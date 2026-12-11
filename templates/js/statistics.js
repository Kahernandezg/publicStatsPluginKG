/**
 * Public Statistics Plugin - Orchestrator.
 *
 * Wires navigation, year changes, and page initialisation. All feature
 * modules live in sibling files and attach themselves to window.PublicStats:
 *
 *   statistics-helpers.js  (escapeHtml, Utils, ChartInstances, ChartConfig,
 *                           YEAR_FILTERABLE_SECTIONS on window.PublicStatsHelpers)
 *   statistics-api.js      (PS.API, PS.Export)
 *   statistics-charts.js   (PS.Charts)
 *   statistics-tables.js   (PS.Tables)
 *   statistics-maps.js     (PS.Maps)
 *   statistics-impact.js   (PS.AuthorStats, PS.Impact)
 *
 * Globals it reads (defined in publicStats.tpl before this script loads):
 *   statsData, selectedYear, selectedAuthor, i18n,
 *   window.enabledSubsections, window.defaultSection
 */
(function () {
  "use strict";

  const { Utils, YEAR_FILTERABLE_SECTIONS } = window.PublicStatsHelpers;
  const PS = window.PublicStats || {};
  const { API, Export, Charts, Tables, Maps, AuthorStats, Impact } = PS;

  const Navigation = {
    toggleSection(sectionId) {
      const content = document.getElementById(sectionId + "-content");
      if (content) {
        const isCollapsed = content.classList.contains("section-collapsed");
        content.classList.toggle("section-collapsed");
        const section = content.closest(".sidebar-section");
        const toggle = section.querySelector(".section-toggle");
        if (toggle) {
          toggle.style.transform = isCollapsed
            ? "rotate(0deg)"
            : "rotate(-90deg)";
        }
      }
    },

    showSection(sectionId) {
      document.querySelectorAll(".content-section").forEach((section) => {
        section.style.display = "none";
      });

      document.querySelectorAll(".menu-link").forEach((link) => {
        link.classList.remove("active");
      });

      const targetSection = document.getElementById(sectionId);
      if (targetSection) targetSection.style.display = "block";

      const activeLink = document.querySelector(
        `.menu-link[data-section="${sectionId}"]`,
      );
      if (activeLink) activeLink.classList.add("active");

      this.updateYearSelectorVisibility(sectionId);
      setTimeout(() => this.initializeSectionContent(sectionId), 100);
    },

    updateYearSelectorVisibility(sectionId) {
      const yearSelector = document.querySelector(".year-selector-container");
      if (!yearSelector) return;

      if (YEAR_FILTERABLE_SECTIONS.includes(sectionId)) {
        yearSelector.style.display = "block";
        yearSelector.style.opacity = "1";
      } else {
        yearSelector.style.display = "none";
      }
    },

    async loadAuthorSelector() {
      const selector = document.getElementById("authorSelector");
      if (!selector || selector.options.length > 1) return;

      try {
        const minPubs = 1;
        const authors = await API.getAuthorsList(minPubs);

        selector.innerHTML =
          '<option value="">' +
          (i18n.selectAuthorPlaceholder || "Select an author...") +
          "</option>";

        authors.forEach((author) => {
          const option = document.createElement("option");
          option.value = author.key;

          let text = author.name;
          if (author.affiliation) {
            text += ` (${author.affiliation})`;
          }
          text += ` - ${author.publicationCount} pub.`;

          option.textContent = text;
          selector.appendChild(option);
        });

        if (selectedAuthor) {
          selector.value = selectedAuthor;
        }
      } catch (error) {
        if (error && error.code === "STALE_REQUEST") return;
        console.error("Error loading authors list:", error);
      }
    },

    async initializeSectionContent(sectionId) {
      Utils.showLoadingIndicator();

      try {
        const year = selectedYear || null;

        const handlers = {
          "monthly-trends": async () => {
            await API.getMonthlyStats(year);
            Charts.initializeMonthlyChart();
          },
          "annual-trends": async () => {
            await API.getAnnualStats();
            Charts.initializeAnnualChart();
          },
          "geographic-distribution": async () => {
            await API.getCountryData();
            Maps.initializeWorldMap();
            Maps.renderGeographicTable();
          },
          "general-views": async () => {
            await Tables.renderTopViewedArticles();
          },
          "general-issues": async () => {
            await API.getIssueStats(year);
            Charts.initializeIssueChart();
            Tables.renderIssueTable();
          },
          "general-languages": async () => {
            const sel = document.getElementById("languageIssueFilter");
            const issueId = sel && sel.value ? parseInt(sel.value, 10) : null;
            await API.getLanguageStats(issueId);
            Charts.initializeLanguageChart();
            Tables.renderLanguageTable();
          },
          "language-trends": async () => {
            await API.getLanguageTrends();
            Charts.initializeLanguageTrendsChart();
            Tables.renderLanguageTrendsSummary();
          },
          "general-sections": async () => {
            await API.getSectionStats(year);
            Charts.initializeSectionChart();
            Tables.renderSectionTable();
          },
          "general-downloads": async () => {
            await Tables.renderTopDownloadedArticles();
          },
          "recent-downloads": async () => {
            await API.getRecentDownloaded();
            Tables.renderRecentTopDownloaded();
          },
          "recent-views": async () => {
            await API.getRecentViewed();
            Tables.renderRecentTopViewed();
          },
          "editorial-submissions": async () => {
            await API.getEditorialStats(year);
            Charts.initializeEditorialChart();
            Tables.renderEditorialSummary();
          },
          "editorial-annual": async () => {
            await API.getEditorialAnnual();
            Charts.initializeEditorialAnnualChart();
            Tables.renderEditorialAnnualSummary();
          },
          "authors-by-country": async () => {
            await API.getAuthorsByCountry();
            Maps.initializeAuthorsWorldMap();
            Tables.renderAuthorsByCountryTable();
          },
          "authors-by-institution": async () => {
            await API.getAuthorsByInstitution();
            Charts.initializeInstitutionChart();
            Tables.renderInstitutionTable();
          },
          "reviewers-by-country": async () => {
            await API.getReviewersByCountry();
            Maps.initializeReviewersWorldMap();
            Tables.renderReviewersByCountryTable();
          },
          "reviewers-by-institution": async () => {
            await API.getReviewersByInstitution();
            Charts.initializeReviewerInstitutionChart();
            Tables.renderReviewerInstitutionTable();
          },
          "reviewer-list": async () => {
            const sel = document.getElementById("reviewerListYearFilter");
            if (sel && !sel.dataset.initialized) {
              const prevYear = String(new Date().getFullYear() - 1);
              if ([...sel.options].some((o) => o.value === prevYear))
                sel.value = prevYear;
              sel.dataset.initialized = "1";
            }
            const listYear = sel?.value || null;
            const title = document.getElementById("reviewerListCardTitle");
            if (title) {
              title.textContent = listYear
                ? `${i18n.reviewerListCardTitle} ${listYear}`
                : i18n.reviewerListCardTitle;
            }
            await API.getReviewerList(listYear || null);
            Tables.renderReviewerListTable();
          },
          "first-decision-stats": async () => {
            await API.getFirstDecisionStats(year);
            Tables.renderFirstDecisionSummary();
            Tables.renderFirstDecisionTable();
          },
          "acceptance-publication-stats": async () => {
            await API.getAcceptancePublicationStats(year);
            Tables.renderAcceptancePublicationSummary();
            Tables.renderAcceptancePublicationTable();
          },
          "rejection-rate": async () => {
            await API.getEditorialAnnual();
            Charts.initializeRejectionRateChart();
            Charts.renderRejectionRateSummary();
            Charts.renderRejectionRateTable();
          },
          "author-individual-stats": async () => {
            await this.loadAuthorSelector();
            if (selectedAuthor) {
              const y = selectedYear || null;
              await API.getAuthorStats(selectedAuthor, y);
              AuthorStats.renderAll();
            }
          },
          "bibliometric-notebook": async () => {
            await Impact.renderBibliometricNotebook();
          },
          "top-cited": async () => {
            await Impact.renderTopCited();
          },
          "citation-evolution": async () => {
            const sel = document.getElementById("citedArticlesYearFilter");
            if (sel) {
              sel.value = Impact.citedArticlesYear || "all";
            }
            await Impact.renderCitationEvolution();
          },
          "open-access-stats": async () => {
            await Impact.renderOpenAccessStats();
          },
          "thematic-profile": async () => {
            await Impact.renderThematicProfile();
          },
          "citations-map": async () => {
            await Maps.initializeCitationsMap();
          },
          "citing-journals": async () => {
            await Impact.renderCitingJournals();
          },
        };

        if (handlers[sectionId]) {
          await handlers[sectionId]();
        }

        Export.initializeExportButtons();
      } catch (error) {
        if (error && error.code === "STALE_REQUEST") {
          // The user changed year mid-fetch; the new fetch already owns the UI.
          return;
        }
        console.error("Error loading section:", error);
        alert(i18n.errorLoading || "Error loading data");
      } finally {
        Utils.hideLoadingIndicator();
      }
    },

    updateSectionTitles(year) {
      const yearText = year ? ` (${year})` : "";
      const titles = {
        "monthly-trends": `${i18n.monthlyOverview}${yearText}`,
        "general-downloads": `${i18n.mostDownloadedArticles}${yearText}`,
        "general-views": `${i18n.mostViewedArticles}${yearText}`,
        "general-issues": `${i18n.downloadsByIssue}${yearText}`,
        "general-sections": `${i18n.downloadsBySection}${yearText}`,
        "editorial-submissions": `${i18n.submissionsOverview}${yearText}`,
        "acceptance-publication-stats": `${i18n.acceptancePublicationStats}${yearText}`,
        "first-decision-stats": `${i18n.firstDecisionStats}${yearText}`,
      };

      Object.keys(titles).forEach((id) => {
        const section = document.getElementById(id);
        if (section) {
          const title = section.querySelector(".content-title");
          if (title) title.textContent = titles[id];
        }
      });

      const issueTable = document.querySelector(
        "#general-issues .stats-card:nth-child(2) .card-title",
      );
      if (issueTable) {
        issueTable.textContent = `${i18n.downloadsByIssue}${yearText}`;
      }
    },
  };

  const DataManager = {
    changeYear(year) {
      selectedYear = year;
      API.invalidateInflight();
      API.clearYearDependentCache();
      API.clearAuthorCache();
      Navigation.updateSectionTitles(year);

      const newUrl = new URL(window.location.href);
      if (year) {
        newUrl.searchParams.set("year", year);
      } else {
        newUrl.searchParams.delete("year");
      }
      window.history.pushState({ year: year }, "", newUrl.toString());

      const current = document.querySelector(
        '.content-section[style*="display: block"]',
      );
      if (current) {
        Navigation.initializeSectionContent(current.id);
      }
    },
  };

  PS.Navigation = Navigation;
  PS.DataManager = DataManager;

  window.toggleSection = function (sectionId) {
    Navigation.toggleSection(sectionId);
  };

  window.showSection = function (sectionId) {
    Navigation.showSection(sectionId);
  };

  window.changeYear = function (year) {
    DataManager.changeYear(year);
  };

  window.resetChartZoom = function (chartId) {
    Charts.resetZoom(chartId);
  };

  window.initializeSectionContent = function (sectionId) {
    Navigation.initializeSectionContent(sectionId);
  };

  window.showNoDataMessage = function (containerId, message) {
    Utils.showNoDataMessage(containerId, message);
  };

  window.changeAuthor = async function (authorKey) {
    if (!authorKey) {
      selectedAuthor = null;
      AuthorStats.showNoData();
      return;
    }

    selectedAuthor = authorKey;
    API.clearAuthorCache();

    Utils.showLoadingIndicator();
    try {
      const year = selectedYear || null;
      await API.getAuthorStats(authorKey, year);
      AuthorStats.renderAll();
    } catch (error) {
      if (error && error.code === "STALE_REQUEST") return;
      console.error("Error loading author stats:", error);
      alert(i18n.errorLoading || "Error loading data");
    } finally {
      Utils.hideLoadingIndicator();
    }
  };

  window.updateIssueChart = function (limit) {
    Charts.issueChartLimit = limit;
    Charts.initializeIssueChart();
  };

  window.updateJournalsChart = function (limit) {
    Impact.journalsChartLimit = limit;
    if (Impact.citingJournalsOriginalData) {
      const filteredData = Impact.filterCitingJournalsByCitationYear(
        Impact.citingJournalsSelectedYear,
      );
      Impact.renderCitingJournalsChart(filteredData);
      Impact.renderCitingJournalsTable(filteredData);
    }
  };

  window.filterLanguagesByIssue = async function (issueId) {
    const id = issueId ? parseInt(issueId, 10) : null;
    Utils.showLoadingIndicator();
    try {
      await API.getLanguageStats(id);
      Charts.initializeLanguageChart();
      Tables.renderLanguageTable();
    } catch (error) {
      if (error && error.code === "STALE_REQUEST") return;
      console.error("Error filtering languages by issue:", error);
    } finally {
      Utils.hideLoadingIndicator();
    }
  };

  window.filterReviewerListByYear = async function (year) {
    statsData.reviewerList = null;
    API.invalidateInflight();
    const title = document.getElementById("reviewerListCardTitle");
    if (title) {
      title.textContent = year
        ? `${i18n.reviewerListCardTitle} ${year}`
        : i18n.reviewerListCardTitle;
    }
    Utils.showLoadingIndicator();
    try {
      await API.getReviewerList(year || null);
      Tables.renderReviewerListTable();
    } catch (error) {
      if (error && error.code === "STALE_REQUEST") return;
      console.error("Error loading reviewer list:", error);
    } finally {
      Utils.hideLoadingIndicator();
    }
  };

  window.filterCitedArticlesByYear = async function (year) {
    Impact.citedArticlesYear = year && year !== "all" ? year : null;
    API.invalidateInflight();
    Utils.showLoadingIndicator();
    try {
      await Impact.renderCitedArticlesTable();
    } catch (error) {
      if (error && error.code === "STALE_REQUEST") return;
      console.error("Error filtering cited articles:", error);
    } finally {
      Utils.hideLoadingIndicator();
    }
  };

  window.filterCitingJournalsByYear = function (year) {
    Impact.citingJournalsSelectedYear = year;
    if (Impact.citingJournalsOriginalData) {
      const filteredData = Impact.filterCitingJournalsByCitationYear(year);
      Impact.renderCitingJournalsChart(filteredData);
      Impact.renderCitingJournalsTable(filteredData);
    }
  };

  window.toggleJournalArticles = function (index) {
    const detailRow = document.getElementById(`journal-articles-${index}`);
    const expandIcon = document.getElementById(`expand-icon-${index}`);

    if (detailRow && expandIcon) {
      if (detailRow.style.display === "none") {
        detailRow.style.display = "table-row";
        expandIcon.innerHTML = '<i class="fa-solid fa-chevron-down"></i>';
      } else {
        detailRow.style.display = "none";
        expandIcon.innerHTML = '<i class="fa-solid fa-chevron-right"></i>';
      }
    }
  };

  window.updateSectionChart = function (limit) {
    Charts.sectionChartLimit = limit;
    Charts.initializeSectionChart();
  };

  window.updateThematicChart = async function (limit) {
    Impact.thematicChartLimit = limit;
    const response = await API.getThematicProfile();
    if (response && response.is_computing) return;
    Impact.renderThematicChart((response && response.topics) || []);
  };

  window.loadBibliometricNotebook = async function (identifier, refresh) {
    const input = document.getElementById("globalJournalInput");
    const target =
      typeof identifier === "string" && identifier.trim()
        ? identifier.trim()
        : input
          ? input.value.trim()
          : window.openAlexSourceId || window.defaultJournalIssn || "";
    await window.applyGlobalJournal(target, Boolean(refresh));
  };

  window.applyGlobalJournal = async function (identifier, refresh = false) {
    const target = (
      identifier ||
      document.getElementById("globalJournalInput")?.value ||
      window.openAlexSourceId ||
      window.defaultJournalIssn ||
      ""
    ).trim();
    if (!target) return;

    const dropdown = document.getElementById("journalSearchDropdown");
    if (dropdown) dropdown.style.display = "none";

    const connectBtn = document.getElementById("globalJournalConnectBtn");
    if (connectBtn) connectBtn.disabled = true;

    Utils.showLoadingIndicator();
    try {
      const payload = await API.setActiveJournal(target, Boolean(refresh));
      if (payload && payload.report) {
        Impact.updateGlobalJournalHeader(payload.report);
      }

      // Reset author dropdown so it reloads for the newly connected journal
      const authorSel = document.getElementById("authorSelector");
      if (authorSel) {
        authorSel.innerHTML = `<option value="">${i18n.selectAuthorPlaceholder || "Select an author..."}</option>`;
        selectedAuthor = null;
      }

      const current = document.querySelector(
        '.content-section[style*="display: block"]',
      );
      if (current) {
        await Navigation.initializeSectionContent(current.id);
      }
    } catch (error) {
      if (error && error.code === "STALE_REQUEST") return;
      console.error("Error switching active journal:", error);
      const metaEl = document.getElementById("globalJournalMeta");
      if (metaEl) {
        const { escapeHtml } = window.PublicStatsHelpers;
        metaEl.innerHTML = `<span style="color:#b91c1c;">${escapeHtml(error?.message || i18n.errorLoading || "Error connecting journal")}</span>`;
      }
    } finally {
      if (connectBtn) connectBtn.disabled = false;
      Utils.hideLoadingIndicator();
    }
  };

  function initGlobalJournalConfigurator() {
    const { escapeHtml } = window.PublicStatsHelpers;
    const input = document.getElementById("globalJournalInput");
    const dropdown = document.getElementById("journalSearchDropdown");
    const preset = document.getElementById("globalJournalPreset");
    const connectBtn = document.getElementById("globalJournalConnectBtn");
    const refreshBtn = document.getElementById("globalJournalRefreshBtn");

    if (preset) {
      preset.addEventListener("change", () => {
        if (preset.value) {
          if (input) input.value = preset.value;
          window.applyGlobalJournal(preset.value, false);
        }
      });
    }

    if (connectBtn && input) {
      connectBtn.addEventListener("click", () => {
        window.applyGlobalJournal(input.value, false);
      });
    }

    if (refreshBtn) {
      refreshBtn.addEventListener("click", () => {
        const val =
          (input && input.value.trim()) ||
          window.openAlexSourceId ||
          window.defaultJournalIssn ||
          "";
        window.applyGlobalJournal(val, true);
      });
    }

    if (input && dropdown) {
      let searchTimer = null;

      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          dropdown.style.display = "none";
          window.applyGlobalJournal(input.value, false);
        } else if (e.key === "Escape") {
          dropdown.style.display = "none";
        }
      });

      input.addEventListener("input", () => {
        const q = input.value.trim();
        clearTimeout(searchTimer);

        // Skip autocomplete lookup for exact IDs / ISSNs, let user search freely for journal names
        if (!q || q.length < 3 || /^S\d+$/i.test(q) || /^\d{4}-?\d{3}[\dxX]$/.test(q)) {
          dropdown.style.display = "none";
          return;
        }

        searchTimer = setTimeout(async () => {
          try {
            const data = await API.searchOpenAlexSources(q);
            const results = (data && data.results) || [];
            if (results.length === 0) {
              dropdown.style.display = "none";
              return;
            }
            dropdown.innerHTML = results
              .map(
                (src) => `
                  <button type="button" class="ps-journal-option" data-id="${escapeHtml(src.id)}">
                    <div class="ps-journal-option-title">${escapeHtml(src.displayName)}</div>
                    <div class="ps-journal-option-meta">
                      ${escapeHtml(src.id)}
                      ${src.issnL ? ` &middot; ISSN ${escapeHtml(src.issnL)}` : ""}
                      ${src.worksCount ? ` &middot; ${Number(src.worksCount).toLocaleString()} works` : ""}
                    </div>
                  </button>
                `,
              )
              .join("");

            dropdown.querySelectorAll(".ps-journal-option").forEach((btn) => {
              btn.addEventListener("click", () => {
                const chosenId = btn.dataset.id;
                if (chosenId) {
                  input.value = chosenId;
                  window.applyGlobalJournal(chosenId, false);
                }
              });
            });

            dropdown.style.display = "block";
          } catch (err) {
            console.warn("Source autocomplete failed:", err);
            dropdown.style.display = "none";
          }
        }, 260);
      });

      document.addEventListener("click", (e) => {
        if (!e.target.closest(".ps-journal-search-wrap")) {
          dropdown.style.display = "none";
        }
      });
    }
  }

  window.addEventListener("popstate", function (event) {
    if (event.state && event.state.year !== undefined) {
      const yearSelector = document.getElementById("yearSelector");
      if (yearSelector) {
        yearSelector.value = event.state.year || "";
        DataManager.changeYear(event.state.year);
      }
    }
  });

  document.addEventListener("DOMContentLoaded", function () {
    initGlobalJournalConfigurator();

    document.querySelectorAll(".sidebar-section").forEach((section) => {
      const content = section.querySelector(".section-content");
      const toggle = section.querySelector(".section-toggle");
      if (
        toggle &&
        content &&
        content.classList.contains("section-collapsed")
      ) {
        toggle.style.transform = "rotate(-90deg)";
      }
    });

    const enabledSubs = Array.isArray(window.enabledSubsections)
      ? window.enabledSubsections
      : null;

    if (enabledSubs) {
      document.querySelectorAll(".menu-link[data-section]").forEach((link) => {
        if (!enabledSubs.includes(link.dataset.section)) {
          link.closest(".menu-item").classList.add("ps-item-disabled");
        }
      });

      document
        .querySelectorAll(".sidebar-section[data-group]")
        .forEach((group) => {
          const total = group.querySelectorAll(".menu-item").length;
          const hidden = group.querySelectorAll(
            ".menu-item.ps-item-disabled",
          ).length;
          if (total > 0 && total === hidden) {
            group.classList.add("ps-group-disabled");
          }
        });
    }

    const firstLink = document.querySelector(
      ".sidebar-section:not(.ps-group-disabled) .menu-item:not(.ps-item-disabled) .menu-link",
    );
    if (firstLink) firstLink.classList.add("active");

    const start =
      typeof window.defaultSection === "string" && window.defaultSection
        ? window.defaultSection
        : "monthly-trends";
    const startLink = document.querySelector(`.menu-link[data-section="${start}"]`);
    if (startLink) {
      const groupContent = startLink.closest(".section-content");
      if (groupContent && groupContent.classList.contains("section-collapsed")) {
        groupContent.classList.remove("section-collapsed");
        const toggle = groupContent.closest(".sidebar-section")?.querySelector(".section-toggle");
        if (toggle) toggle.style.transform = "rotate(0deg)";
      }
    }
    Navigation.showSection(start);

    // Hydrate top bar metadata silently when initial section isn't bibliometric-notebook
    if (start !== "bibliometric-notebook") {
      API.getBibliometricNotebook()
        .then((report) => {
          if (report) Impact.updateGlobalJournalHeader(report);
        })
        .catch(() => {});
    }

    setTimeout(() => {
      Export.initializeExportButtons();
    }, 500);
  });
})();

