/**
 * Public Statistics - Author and impact modules.
 *
 * Registers window.PublicStats.AuthorStats (per-author dashboard) and
 * window.PublicStats.Impact (citations, OA, thematic profile, citing journals).
 *
 * Depends on window.PublicStatsHelpers (escapeHtml, Utils) and
 * window.PublicStats.API. Template globals: statsData, selectedYear, i18n.
 */
(function () {
  "use strict";

  const { escapeHtml, Utils } = window.PublicStatsHelpers;
  const PS = (window.PublicStats = window.PublicStats || {});

  // e.g. "Computing statistics... 50/200" while a chunked job is running.
  function computingText(response) {
    const base = i18n.computingPlaceholder;
    const progress = response && response.progress;
    if (progress && progress.total) {
      return `${base} ${parseInt(progress.processed, 10) || 0}/${parseInt(progress.total, 10) || 0}`;
    }
    return base;
  }

  const AuthorStats = {
    chartInstances: {
      temporal: null,
      sections: null,
    },

    async renderAll() {
      const data = statsData.authorStats;

      if (!data || !data.author) {
        this.showNoData();
        return;
      }

      this.renderAuthorInfo(data.author);
      this.renderSummary(data.summary);
      this.renderTemporalChart(data.temporal);
      this.renderSectionsChart(data.sections);
      this.renderArticlesTable(data.articles);
      this.renderCoAuthorsTable(data.coAuthors);
      document.getElementById("authorInfoCard").style.display = "block";
      document.getElementById("authorSummarySection").style.display = "block";
      document.getElementById("authorArticlesSection").style.display = "block";
      document.getElementById("authorCoAuthorsSection").style.display = "block";
    },

    showNoData() {
      document.getElementById("authorInfoCard").style.display = "none";
      document.getElementById("authorSummarySection").style.display = "none";
      document.getElementById("authorArticlesSection").style.display = "none";
      document.getElementById("authorCoAuthorsSection").style.display = "none";
    },

    renderAuthorInfo(author) {
      const container = document.getElementById("authorInfoContent");
      if (!container) return;

      let html = `
                <div class="ps-author-cards-grid">
                    <div><strong>${i18n.name || "Name"}:</strong> ${escapeHtml(author.fullName || "")}</div>
            `;

      if (author.affiliation) {
        html += `<div><strong>${i18n.affiliation || "Affiliation"}:</strong> ${escapeHtml(author.affiliation)}</div>`;
      }

      if (author.country) {
        html += `<div><strong>${i18n.country || "Country"}:</strong> ${escapeHtml(author.country)}</div>`;
      }

      if (author.orcid) {
        // Strip URL prefix; render link only if canonical ORCID format.
        const bareOrcid = String(author.orcid).replace(
          /^https?:\/\/orcid\.org\//i,
          "",
        );
        const safeOrcid = escapeHtml(bareOrcid);
        if (/^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/i.test(bareOrcid)) {
          html += `<div><strong>ORCID:</strong> <a class="ps-article-link" href="https://orcid.org/${safeOrcid}" target="_blank" rel="noopener noreferrer">${safeOrcid}</a></div>`;
        } else {
          html += `<div><strong>ORCID:</strong> ${safeOrcid}</div>`;
        }
      }

      html += "</div>";
      container.innerHTML = html;
    },

    renderSummary(summary) {
      document.getElementById("authorTotalArticles").textContent =
        summary.totalArticles || 0;
      document.getElementById("authorTotalDownloads").textContent = (
        summary.totalDownloads || 0
      ).toLocaleString();
      document.getElementById("authorTotalViews").textContent = (
        summary.totalViews || 0
      ).toLocaleString();
      document.getElementById("authorAvgDownloads").textContent = (
        summary.avgDownloadsPerArticle || 0
      ).toFixed(1);
      document.getElementById("authorAvgViews").textContent = (
        summary.avgViewsPerArticle || 0
      ).toFixed(1);
      document.getElementById("authorTotalAccesses").textContent = (
        summary.totalAccesses || 0
      ).toLocaleString();
    },

    renderTemporalChart(temporal) {
      const ctx = document.getElementById("authorTemporalChart");
      if (!ctx || !temporal || temporal.length === 0) return;

      if (this.chartInstances.temporal) {
        this.chartInstances.temporal.destroy();
      }

      this.chartInstances.temporal = new Chart(ctx.getContext("2d"), {
        type: "bar",
        data: {
          labels: temporal.map((t) => t.year),
          datasets: [
            {
              label: i18n.publications || "Publications",
              data: temporal.map((t) => t.count),
              backgroundColor: "#8b2635",
              borderColor: "#6b1e2a",
              borderWidth: 1,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
          },
          scales: {
            y: {
              beginAtZero: true,
              ticks: { precision: 0 },
            },
          },
        },
      });
    },

    renderSectionsChart(sections) {
      const ctx = document.getElementById("authorSectionsChart");
      if (!ctx || !sections || sections.length === 0) return;

      if (this.chartInstances.sections) {
        this.chartInstances.sections.destroy();
      }

      const colors = Utils.generateColors(sections.length);

      this.chartInstances.sections = new Chart(ctx.getContext("2d"), {
        type: "pie",
        data: {
          labels: sections.map((s) => s.sectionTitle),
          datasets: [
            {
              data: sections.map((s) => s.count),
              backgroundColor: colors,
              borderWidth: 2,
              borderColor: "#fff",
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              display: true,
              position: "bottom",
            },
          },
        },
      });
    },

    renderArticlesTable(articles) {
      const tbody = document.getElementById("authorArticlesTableBody");
      if (!tbody) return;

      if (!articles || articles.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" class="ps-empty-message">
                    ${i18n.noArticles || "No articles to display"}
                </td></tr>`;
        return;
      }

      tbody.innerHTML = "";
      articles.forEach((article, index) => {
        const row = tbody.insertRow();
        row.insertCell(0).textContent = index + 1;

        const titleCell = row.insertCell(1);
        titleCell.innerHTML = `<a href="${escapeHtml(
          article.urlPublished,
        )}">${escapeHtml(article.title)}</a>`;

        row.insertCell(2).textContent = article.datePublished || "-";
        row.insertCell(3).textContent = article.section || "-";
        row.insertCell(4).textContent = article.downloads.toLocaleString();
        row.insertCell(5).textContent = article.views.toLocaleString();
        row.insertCell(6).textContent = article.total.toLocaleString();
      });
    },

    renderCoAuthorsTable(coAuthors) {
      const tbody = document.getElementById("authorCoAuthorsTableBody");
      if (!tbody) return;

      if (!coAuthors || coAuthors.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" class="ps-empty-message">
                    ${i18n.noCoAuthors || "No co-authors to display"}
                </td></tr>`;
        return;
      }

      tbody.innerHTML = "";
      coAuthors.forEach((coAuthor, index) => {
        const row = tbody.insertRow();
        row.insertCell(0).textContent = index + 1;
        row.insertCell(1).textContent = coAuthor.name;
        row.insertCell(2).textContent = coAuthor.affiliation || "-";
        row.insertCell(3).textContent = coAuthor.collaborations;
      });
    },
  };

  const Impact = {
    chartInstance: null,
    citedArticlesYear: null,

    async renderTopCited() {
      const body = document.getElementById("topCitedArticlesTableBody");
      if (!body) return;

      Utils.showLoadingIndicator();
      try {
        const response = await PS.API.getTopCited(20);

        if (response && response.is_computing) {
          body.innerHTML = `<tr><td colspan="5" class="ps-empty-message">${escapeHtml(computingText(response))}</td></tr>`;
          return;
        }

        const articles = (response && response.articles) || [];

        if (!articles || articles.length === 0) {
          body.innerHTML = `<tr><td colspan="5" class="ps-empty-message">${i18n.noCitationData}</td></tr>`;
          return;
        }

        body.innerHTML = "";
        articles.forEach((article, index) => {
          const row = body.insertRow();
          row.insertCell(0).textContent = index + 1;
          row.insertCell(1).innerHTML = `<a href="${escapeHtml(
            article.urlPublished,
          )}">${escapeHtml(article.title)}</a>`;
          row.insertCell(2).textContent = article.authors || "-";
          row.insertCell(3).textContent = article.year || "-";

          const citCell = row.insertCell(4);
          citCell.textContent = (article.citations || 0).toLocaleString();
          citCell.className =
            "ps-cell-bold-right " +
            (article.citations > 50
              ? "ps-color-success"
              : article.citations > 20
                ? "ps-color-warning"
                : "ps-color-muted");
        });
      } catch (error) {
        if (error && error.code === "STALE_REQUEST") return;
        console.error("Error loading cited articles:", error);
        body.innerHTML = `<tr><td colspan="5" class="ps-error-message">${i18n.errorLoading}</td></tr>`;
      } finally {
        Utils.hideLoadingIndicator();
      }
    },

    async renderCitationEvolution() {
      const canvas = document.getElementById("citationEvolutionChart");
      if (!canvas) return;

      // Show/hide a sibling <p> to keep the canvas in the DOM.
      const showPlaceholder = (text, cls) => {
        const container = canvas.parentElement;
        canvas.style.display = "none";
        let ph = container.querySelector(".ps-computing-placeholder");
        if (!ph) {
          ph = document.createElement("p");
          ph.className = "ps-computing-placeholder";
          ph.style.cssText =
            "display:flex;align-items:center;justify-content:center;height:100%;margin:0;text-align:center;";
          container.appendChild(ph);
        }
        ph.className = `ps-computing-placeholder ${cls}`;
        ph.textContent = text || "";
      };
      const clearPlaceholder = () => {
        const ph = canvas.parentElement.querySelector(
          ".ps-computing-placeholder",
        );
        if (ph) ph.remove();
        canvas.style.display = "";
      };

      Utils.showLoadingIndicator();
      try {
        const response = await PS.API.getCitationEvolution();

        if (response && response.is_computing) {
          showPlaceholder(computingText(response), "ps-empty-message");
          return;
        }

        const data = (response && response.data) || [];

        if (!data || data.length === 0) {
          showPlaceholder(i18n.noCitationData, "ps-empty-message");
          return;
        }

        clearPlaceholder();

        if (this.chartInstance) {
          this.chartInstance.destroy();
        }

        this.chartInstance = new Chart(canvas.getContext("2d"), {
          type: "line",
          data: {
            labels: data.map((d) => d.year),
            datasets: [
              {
                label: i18n.citationsReceived || "Citations received",
                data: data.map((d) => d.citations),
                borderColor: "#8b2635",
                backgroundColor: "rgba(139, 38, 53, 0.1)",
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointRadius: 4,
                pointHoverRadius: 6,
                pointBackgroundColor: "#8b2635",
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: false },
              zoom: {
                zoom: {
                  wheel: { enabled: true },
                  pinch: { enabled: true },
                  mode: "x",
                },
                pan: {
                  enabled: true,
                  mode: "x",
                },
              },
            },
            scales: {
              y: {
                beginAtZero: true,
                ticks: { precision: 0 },
              },
              x: {
                ticks: { maxRotation: 45, minRotation: 45 },
              },
            },
          },
        });

        await this.renderCitedArticlesTable();
      } catch (error) {
        if (error && error.code === "STALE_REQUEST") return;
        console.error("Error loading citation evolution:", error);
        showPlaceholder(i18n.errorLoading, "ps-error-message");
      } finally {
        Utils.hideLoadingIndicator();
      }
    },

    async renderCitedArticlesTable() {
      const tbody = document.getElementById("citedArticlesTableBody");
      if (!tbody) return;

      try {
        const year = this.citedArticlesYear || null;
        const response = await PS.API.getTopCited(20, year);

        const table = tbody.closest("table");
        if (table) {
          const citationsHeader = table.querySelector("thead tr th:last-child");
          if (citationsHeader) {
            citationsHeader.textContent = year
              ? (i18n.citationsReceivedInYear || "Citations received in ") +
                year
              : i18n.externalCitations || "External Citations";
          }
        }

        const title = document.getElementById("citedArticlesCardTitle");
        if (title) {
          const base = i18n.topCitedArticles || "Top cited articles";
          title.textContent = year ? `${base} (${year})` : base;
        }

        if (response && response.is_computing) {
          tbody.innerHTML = `<tr><td colspan="5" class="ps-empty-message">${escapeHtml(computingText(response))}</td></tr>`;
          return;
        }

        const articles = (response && response.articles) || [];

        if (!articles || articles.length === 0) {
          tbody.innerHTML = `<tr><td colspan="5" class="ps-empty-message">${i18n.noCitationData}</td></tr>`;
          return;
        }

        tbody.innerHTML = "";
        articles.forEach((article, index) => {
          const row = tbody.insertRow();
          row.insertCell(0).textContent = index + 1;
          row.insertCell(1).innerHTML = `<a href="${escapeHtml(
            article.urlPublished,
          )}">${escapeHtml(article.title)}</a>`;
          row.insertCell(2).textContent = article.authors || "-";
          row.insertCell(3).textContent = article.year || "-";

          const citCell = row.insertCell(4);
          citCell.textContent = (article.citations || 0).toLocaleString();
          citCell.className =
            "ps-cell-bold-right " +
            (article.citations > 50
              ? "ps-color-success"
              : article.citations > 20
                ? "ps-color-warning"
                : "ps-color-muted");
        });
      } catch (error) {
        if (error && error.code === "STALE_REQUEST") return;
        console.error("Error loading cited articles table:", error);
        tbody.innerHTML = `<tr><td colspan="5" class="ps-error-message">${i18n.errorLoading}</td></tr>`;
      }
    },

    oaChartInstance: null,
    async renderOpenAccessStats() {
      Utils.showLoadingIndicator();
      try {
        const response = await PS.API.getOpenAccessStats();
        const data = response;

        if (data && data.is_computing) {
          document.getElementById("oaSummaryCards").innerHTML =
            `<p class="ps-empty-message">${escapeHtml(computingText(data))}</p>`;
          return;
        }

        if (!data || !data.total) {
          document.getElementById("oaSummaryCards").innerHTML =
            `<p class="ps-empty-message">${i18n.noOaData}</p>`;
          return;
        }

        this.renderOaSummaryCards(data);
        this.renderOaDistributionChart(data);
      } catch (error) {
        if (error && error.code === "STALE_REQUEST") return;
        console.error("Error loading OA stats:", error);
        document.getElementById("oaSummaryCards").innerHTML =
          `<p class="ps-error-message">${i18n.errorLoading}</p>`;
      } finally {
        Utils.hideLoadingIndicator();
      }
    },

    renderOaSummaryCards(data) {
      const container = document.getElementById("oaSummaryCards");
      if (!container) return;

      const oaPercentage =
        data.total > 0 ? ((data.open_access / data.total) * 100).toFixed(1) : 0;

      container.innerHTML = `
            <div class="metric-card">
                <div class="metric-value ps-color-success">${oaPercentage}%</div>
                <div class="metric-label">${i18n.oaPercentage}</div>
            </div>
            <div class="metric-card">
                <div class="metric-value ps-color-primary">${data.open_access.toLocaleString()}</div>
                <div class="metric-label">${i18n.openAccess}</div>
            </div>
            <div class="metric-card">
                <div class="metric-value ps-color-muted">${data.total.toLocaleString()}</div>
                <div class="metric-label">${i18n.articlesAnalyzed}</div>
            </div>
        `;
    },

    renderOaDistributionChart(data) {
      const canvas = document.getElementById("oaDistributionChart");
      if (!canvas) return;

      if (this.oaChartInstance) {
        this.oaChartInstance.destroy();
      }

      const labels = [];
      const values = [];
      const colors = [];

      const typeMap = {
        diamond: { label: i18n.oaDiamond, color: "#00BFC4" },
        gold: { label: i18n.oaGold, color: "#f39c12" },
        hybrid: { label: i18n.oaHybrid, color: "#FF9800" },
        green: { label: i18n.oaGreen, color: "#27ae60" },
        bronze: { label: i18n.oaBronze, color: "#CD7F32" },
        closed: { label: i18n.oaClosed, color: "#95a5a6" },
        unknown: { label: i18n.oaUnknown, color: "#bdc3c7" },
      };

      Object.keys(data.by_type || {}).forEach((type) => {
        const count = data.by_type[type];
        if (count > 0) {
          const config = typeMap[type] || { label: type, color: "#666" };
          labels.push(config.label);
          values.push(count);
          colors.push(config.color);
        }
      });

      this.oaChartInstance = new Chart(canvas.getContext("2d"), {
        type: "doughnut",
        data: {
          labels: labels,
          datasets: [
            {
              data: values,
              backgroundColor: colors,
              borderWidth: 2,
              borderColor: "#fff",
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: "bottom",
              labels: {
                padding: 15,
                font: { size: 12 },
              },
            },
          },
        },
      });
    },

    thematicChartInstance: null,

    async renderThematicProfile() {
      Utils.showLoadingIndicator();
      try {
        const response = await PS.API.getThematicProfile();
        const data = response;

        if (data && data.is_computing) {
          document.getElementById("thematicTableBody").innerHTML =
            `<tr><td colspan="4" class="ps-empty-message">${escapeHtml(computingText(data))}</td></tr>`;
          return;
        }

        if (!data || !data.topics || data.topics.length === 0) {
          document.getElementById("thematicTableBody").innerHTML =
            `<tr><td colspan="4" class="ps-empty-message">${i18n.noThematicData}</td></tr>`;
          return;
        }

        this.renderThematicChart(data.topics);
        this.renderThematicTable(data.topics);
      } catch (error) {
        if (error && error.code === "STALE_REQUEST") return;
        console.error("Error loading thematic profile:", error);
        document.getElementById("thematicTableBody").innerHTML =
          `<tr><td colspan="4" class="ps-error-message">${i18n.errorLoading}</td></tr>`;
      } finally {
        Utils.hideLoadingIndicator();
      }
    },
    thematicChartLimit: 5,
    renderThematicChart(topics) {
      const canvas = document.getElementById("thematicChart");
      if (!canvas) return;

      if (this.thematicChartInstance) {
        this.thematicChartInstance.destroy();
      }
      const limit = this.thematicChartLimit || topics.length;

      const topTopics = topics.slice(0, limit);
      const colors = Utils.generateColors(topTopics.length);

      this.thematicChartInstance = new Chart(canvas.getContext("2d"), {
        type: "bar",
        data: {
          labels: topTopics.map((t) =>
            t.name.length > 40 ? t.name.substring(0, 40) + "..." : t.name,
          ),
          datasets: [
            {
              label: i18n.articlesInArea || "Articles",
              data: topTopics.map((t) => t.count),
              backgroundColor: colors,
              borderColor: colors.map((c) => c.replace("0.7", "1")),
              borderWidth: 1,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          indexAxis: "y",
          plugins: {
            legend: { display: false },
          },
          scales: {
            x: {
              beginAtZero: true,
              ticks: { precision: 0 },
            },
            y: {
              ticks: {
                autoSkip: false,
                font: { size: 12 },
              },
            },
          },
        },
      });
    },

    renderThematicTable(topics) {
      const tbody = document.getElementById("thematicTableBody");
      if (!tbody) return;

      const colors = Utils.generateColors(topics.length);
      tbody.innerHTML = "";
      topics.forEach((topic, index) => {
        const row = tbody.insertRow();
        row.insertCell(0).textContent = index + 1;

        const colorCell = row.insertCell(1);
        colorCell.innerHTML = `<span class="table-color-indicator" style="background-color: ${colors[index]}"></span>`;

        row.insertCell(2).textContent = topic.name;

        const countCell = row.insertCell(3);
        countCell.textContent = topic.count.toLocaleString();
        countCell.className = "ps-cell-bold-right";
      });
    },

    citingJournalsChartInstance: null,
    citingJournalsOriginalData: null,
    citingJournalsAvailableYears: [],
    citingJournalsSelectedYear: "all",

    async renderCitingJournals() {
      Utils.showLoadingIndicator();
      try {
        const response = await PS.API.getCitingJournals();

        if (response && response.is_computing) {
          document.getElementById("citingJournalsTableBody").innerHTML =
            `<tr><td colspan="6" class="ps-empty-message">${escapeHtml(computingText(response))}</td></tr>`;
          return;
        }

        if (!response || !response.journals || response.journals.length === 0) {
          document.getElementById("citingJournalsTableBody").innerHTML =
            `<tr><td colspan="6" class="ps-empty-message">${i18n.noCitingJournalsData}</td></tr>`;
          return;
        }

        this.citingJournalsOriginalData = response.journals;
        this.citingJournalsAvailableYears = response.available_years || [];

        this.populateCitingJournalsYearFilter();

        const filteredData = this.filterCitingJournalsByCitationYear(
          this.citingJournalsSelectedYear,
        );
        this.renderCitingJournalsChart(filteredData);
        this.renderCitingJournalsTable(filteredData);
      } catch (error) {
        if (error && error.code === "STALE_REQUEST") return;
        console.error("Error loading citing journals:", error);
        document.getElementById("citingJournalsTableBody").innerHTML =
          `<tr><td colspan="6" class="ps-error-message">${i18n.errorLoading}</td></tr>`;
      } finally {
        Utils.hideLoadingIndicator();
      }
    },

    populateCitingJournalsYearFilter() {
      const select = document.getElementById("citingJournalsYearFilter");
      if (!select) return;

      select.innerHTML = `<option value="all">${
        i18n.allTime || "Todo el tiempo"
      }</option>`;

      this.citingJournalsAvailableYears.forEach((year) => {
        const option = document.createElement("option");
        option.value = year;
        option.textContent = year;
        if (year == this.citingJournalsSelectedYear) {
          option.selected = true;
        }
        select.appendChild(option);
      });
    },

    filterCitingJournalsByCitationYear(year) {
      if (!this.citingJournalsOriginalData) return [];

      if (year === "all") {
        // Collapse per-year entries into one row per article, summing times_cited.
        return this.citingJournalsOriginalData.map((journal) => {
          const byId = {};
          (journal.cited_articles || []).forEach((article) => {
            if (!byId[article.id]) {
              byId[article.id] = { ...article, citation_year: null };
            } else {
              byId[article.id].times_cited += article.times_cited;
            }
          });
          const merged = Object.values(byId).sort(
            (a, b) => b.times_cited - a.times_cited,
          );
          return { ...journal, cited_articles: merged };
        });
      }

      return this.citingJournalsOriginalData
        .map((journal) => {
          const filteredArticles = (journal.cited_articles || []).filter(
            (article) => article.citation_year == year,
          );

          const filteredCitations = journal.citations_by_year?.[year] || 0;

          return {
            ...journal,
            citations: filteredCitations,
            cited_articles: filteredArticles,
          };
        })
        .filter((journal) => journal.citations > 0)
        .sort((a, b) => b.citations - a.citations);
    },

    journalsChartLimit: 5,

    renderCitingJournalsChart(data) {
      const canvas = document.getElementById("citingJournalsChart");
      if (!canvas) return;

      if (this.citingJournalsChartInstance) {
        this.citingJournalsChartInstance.destroy();
      }
      const TOP_JOURNALS = this.journalsChartLimit || data.length;
      const topJournals = data.slice(0, TOP_JOURNALS);
      const colors = Utils.generateColors(topJournals.length);

      this.citingJournalsChartInstance = new Chart(canvas.getContext("2d"), {
        type: "bar",
        data: {
          labels: topJournals.map((journal) =>
            journal.name.length > 50
              ? journal.name.substring(0, 50) + "..."
              : journal.name,
          ),
          datasets: [
            {
              label: i18n.citationsFromJournal || "Citations",
              data: topJournals.map((journal) => journal.citations),
              backgroundColor: colors,
              borderColor: colors.map((c) => c.replace("0.7", "1")),
              borderWidth: 1,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          indexAxis: "y",
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: function (context) {
                  return `${context.parsed.x} ${i18n.citations || "citations"}`;
                },
              },
            },
          },
          scales: {
            x: {
              beginAtZero: true,
              ticks: { precision: 0 },
            },
            y: {
              ticks: {
                autoSkip: false,
                font: { size: 12 },
              },
            },
          },
        },
      });
    },

    renderCitingJournalsTable(data) {
      const tbody = document.getElementById("citingJournalsTableBody");
      if (!tbody) return;

      const colors = Utils.generateColors(data.length);
      tbody.innerHTML = "";

      data.forEach((journal, index) => {
        const row = tbody.insertRow();
        row.className = "journal-row";
        row.onclick = () => window.toggleJournalArticles(index);

        const expandCell = row.insertCell(0);
        expandCell.className = "ps-col-expand";
        expandCell.innerHTML = `<span class="expand-icon" id="expand-icon-${index}"><i class="fa-solid fa-chevron-right"></i></span>`;

        const numCell = row.insertCell(1);
        numCell.className = "ps-col-index";
        numCell.textContent = index + 1;

        const colorCell = row.insertCell(2);
        colorCell.className = "ps-col-color";
        colorCell.innerHTML = `<span class="table-color-indicator" style="background-color: ${colors[index]}"></span>`;

        row.insertCell(3).textContent = journal.name;

        const issnCell = row.insertCell(4);
        issnCell.className = "ps-col-issn";
        issnCell.textContent = journal.issn || "-";

        const citCell = row.insertCell(5);
        citCell.className = "ps-col-citations ps-cell-bold-right";
        citCell.textContent = journal.citations.toLocaleString();
        citCell.classList.add(
          journal.citations > 50
            ? "ps-color-success"
            : journal.citations > 20
              ? "ps-color-warning"
              : "ps-color-muted",
        );

        const detailRow = tbody.insertRow();
        detailRow.id = `journal-articles-${index}`;
        detailRow.style.display = "none";
        detailRow.className = "journal-articles-row";

        const detailCell = detailRow.insertCell(0);
        detailCell.colSpan = 6;

        const articles = journal.cited_articles || [];
        if (articles.length > 0) {
          let articlesHtml = `
            <div class="ps-articles-detail">
              <div class="ps-articles-detail-title">
                ${
                  i18n.citedArticlesFromJournal ||
                  "Artículos citados por esta revista"
                }:
              </div>
              <table class="ps-articles-table">
                <colgroup>
                  <col class="ps-col-num">
                  <col class="ps-col-title">
                  <col class="ps-col-authors">
                  <col class="ps-col-year">
                  <col class="ps-col-cited">
                </colgroup>
                <thead>
                  <tr>
                    <th class="ps-col-center">#</th>
                    <th>${i18n.articleTitle || "Título"}</th>
                    <th class="ps-col-authors">${i18n.authors || "Autores"}</th>
                    <th class="ps-col-center ps-col-year">${
                      i18n.year || "Año"
                    }</th>
                    <th class="ps-col-center">${
                      i18n.timesCited || "Veces citado"
                    }</th>
                  </tr>
                </thead>
                <tbody>
          `;

          articles.forEach((article, artIndex) => {
            const titleHtml = article.url
              ? `<a href="${escapeHtml(article.url)}" class="ps-article-link">${escapeHtml(article.title)}</a>`
              : escapeHtml(article.title);
            articlesHtml += `
              <tr>
                <td class="ps-cell-num">${artIndex + 1}</td>
                <td class="ps-cell-title">${titleHtml}</td>
                <td class="ps-cell-authors">${escapeHtml(
                  article.authors || "-",
                )}</td>
                <td class="ps-cell-year">${article.year || "-"}</td>
                <td class="ps-cell-cited">${article.times_cited}</td>
              </tr>
            `;
          });

          articlesHtml += `
                </tbody>
              </table>
            </div>
          `;
          detailCell.innerHTML = articlesHtml;
        } else {
          detailCell.innerHTML = `<div class="ps-articles-detail ps-color-muted">${
            i18n.noArticlesData || "No hay datos de artículos"
          }</div>`;
        }
      });
    },

    updateGlobalJournalHeader(report) {
      if (!report || !report.source) return;
      const src = report.source;
      const titleEl = document.getElementById("globalJournalTitle");
      const metaEl = document.getElementById("globalJournalMeta");
      const inputEl = document.getElementById("globalJournalInput");

      if (titleEl && src.displayName) {
        titleEl.textContent = src.displayName;
      }

      const idLabel =
        src.id && src.id.startsWith("S") && src.id !== "S_LOCAL_OJS"
          ? src.id
          : "";
      const issnLabel = src.issnL ? `ISSN ${src.issnL}` : "";
      const isLive = report.mode === "live";
      const modeText = isLive
        ? i18n.nbSourceLive || "Live OpenAlex API"
        : i18n.nbSourceFallback || "Cached OJS Dataset";

      if (metaEl) {
        const parts = [];
        if (idLabel) parts.push(`<span>${escapeHtml(idLabel)}</span>`);
        if (issnLabel) parts.push(`<span>${escapeHtml(issnLabel)}</span>`);
        parts.push(
          `<span><span class="ps-status-dot ${isLive ? "is-live" : "is-fallback"}"></span> ${escapeHtml(modeText)}</span>`,
        );
        metaEl.innerHTML = parts.join("<span>&middot;</span>");
      }

      if (inputEl && document.activeElement !== inputEl) {
        inputEl.value = idLabel || src.issnL || inputEl.value;
      }
    },

    async renderBibliometricNotebook(identifierInput = null, forceRefresh = false) {
      const bannerEl = document.getElementById("nbSourceBanner");
      const kpiEl = document.getElementById("nbKpiGrid");
      const coverageEl = document.getElementById("nbCoverageBars");
      const tbody = document.getElementById("nbTopCitedTableBody");
      if (!bannerEl || !kpiEl || !coverageEl || !tbody) return;

      const { ChartInstances } = window.PublicStatsHelpers;
      const safeExternalUrl = (raw) => {
        if (!raw || typeof raw !== "string") return "";
        return /^https?:\/\//i.test(raw) || raw.startsWith("/") ? raw : "";
      };

      Utils.showLoadingIndicator();
      try {
        const globalInputEl = document.getElementById("globalJournalInput");
        const identifier =
          (typeof identifierInput === "string" && identifierInput.trim()) ||
          window.openAlexSourceId ||
          (globalInputEl && globalInputEl.value.trim()) ||
          window.defaultJournalIssn ||
          "1386-6710";

        const report = await PS.API.getBibliometricNotebook(identifier, forceRefresh);
        if (!report || !report.source || !report.indicators) return;

        this.updateGlobalJournalHeader(report);

        const src = report.source;
        const ind = report.indicators;

        const warningHtml = report.warning
          ? `<div class="ps-notebook-warning"><i class="fa-solid fa-circle-info"></i><span>${escapeHtml(report.warning)}</span></div>`
          : "";

        const openAlexHref =
          src.id && src.id.startsWith("S") && src.id !== "S_LOCAL_OJS"
            ? `https://openalex.org/sources/${encodeURIComponent(src.id)}`
            : "";

        const metaParts = [
          src.id && src.id.startsWith("S") && src.id !== "S_LOCAL_OJS"
            ? escapeHtml(src.id)
            : null,
          src.issnL ? `ISSN-L ${escapeHtml(src.issnL)}` : null,
          src.publisher ? escapeHtml(src.publisher) : null,
          src.countryCode ? escapeHtml(src.countryCode) : null,
          src.isInDoaj ? "DOAJ" : null,
          src.isOa ? "Open Access" : null,
        ].filter(Boolean);

        bannerEl.innerHTML = `
          <div>
            <div class="ps-notebook-source-title">${escapeHtml(src.displayName)}</div>
            <div class="ps-notebook-source-meta">${metaParts.join(" &middot; ")}</div>
            ${warningHtml}
          </div>
          <div>
            ${
              openAlexHref
                ? `<a class="ps-notebook-btn ps-notebook-btn-ghost" href="${escapeHtml(openAlexHref)}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;"><i class="fa-solid fa-arrow-up-right-from-square"></i><span>OpenAlex</span></a>`
                : ""
            }
          </div>
        `;

        const renderKpiCard = (label, value, sub, accent = false) => `
          <div class="ps-kpi-card">
            <div class="ps-kpi-label">${escapeHtml(label)}</div>
            <div class="ps-kpi-value${accent ? " is-accent" : ""}">${escapeHtml(String(value))}</div>
            <div class="ps-kpi-sub">${sub ? escapeHtml(sub) : "&nbsp;"}</div>
          </div>
        `;

        const extCite = (ind.externalCitations || 0).toLocaleString();
        const selfCite = (ind.selfCitations || 0).toLocaleString();
        const reachSub = `${(ind.citingCountriesCount || 0).toLocaleString()} ${i18n.nbCountries || "countries"}`;

        kpiEl.innerHTML = [
          renderKpiCard(
            i18n.nbWorksIndexed || "Indexed works",
            (ind.worksCount || 0).toLocaleString(),
            `${ind.activeYearsCount ?? 0} ${(i18n.nbActiveYears || "active years").toLowerCase()}`,
            true,
          ),
          renderKpiCard(
            i18n.nbTotalCitations || "Total citations",
            (ind.totalCitations || 0).toLocaleString(),
            `${extCite} ${(i18n.nbExternalCitations || "external").toLowerCase()}`,
          ),
          renderKpiCard(
            i18n.nbCitationsPerWork || "Citations / work",
            ind.citationsPerWork ?? 0,
            `${(ind.uniqueAuthorsSampled || 0).toLocaleString()} ${(i18n.nbUniqueAuthors || "authors").toLowerCase()}`,
          ),
          renderKpiCard(
            i18n.nbHIndex || "h-index",
            ind.hIndex ?? 0,
            `${i18n.nbI10Index || "i10-index"}: ${ind.i10Index ?? 0}`,
          ),
          renderKpiCard(
            i18n.nbI10Index || "i10-index",
            ind.i10Index ?? 0,
            `${i18n.nbPrimaryTopic || "Topic"}: ${ind.topTopicName || "-"}`,
          ),
          renderKpiCard(
            i18n.nbTwoYearImpact || "2-yr mean citedness",
            ind.twoYearMeanCitedness ?? 0,
            "OpenAlex 2yr impact",
          ),
          renderKpiCard(
            i18n.nbSelfCitationRate || "Self-citation rate",
            `${ind.selfCitationRatePct ?? 0}%`,
            `${selfCite} ${(i18n.nbSelfCitations || "self-citations").toLowerCase()}`,
          ),
          renderKpiCard(
            i18n.nbGlobalReach || "Global citing reach",
            `${(ind.citingSourcesCount || 0).toLocaleString()} ${i18n.nbSources || "sources"}`,
            reachSub,
          ),
        ].join("");

        const clampPct = (v) => Math.max(0, Math.min(100, Number(v) || 0));
        const coverageItems = [
          { label: i18n.nbDoiCoverage || "DOI coverage", pct: clampPct(ind.doiCoveragePct) },
          { label: i18n.nbOrcidCoverage || "ORCID coverage", pct: clampPct(ind.orcidCoveragePct) },
          { label: i18n.nbOaCoverage || "Open Access rate", pct: clampPct(ind.openAccessPct) },
          { label: i18n.nbSdgCoverage || "UN SDGs coverage", pct: clampPct(ind.sdgCoveragePct) },
          { label: i18n.nbSinglePaperAuthors || "1-paper authors (Lotka)", pct: clampPct(ind.singlePaperAuthorsPct) },
        ];
        coverageEl.innerHTML = coverageItems
          .map(
            (item) => `
              <div class="ps-coverage-metric">
                <div class="ps-coverage-item-head">
                  <span>${escapeHtml(item.label)}</span>
                  <strong>${item.pct.toFixed(1)}%</strong>
                </div>
                <div class="ps-coverage-track">
                  <div class="ps-coverage-fill" style="width:${item.pct}%;"></div>
                </div>
              </div>
            `,
          )
          .join("");

        const setCanvasEmpty = (canvasId, msg) => {
          const canvas = document.getElementById(canvasId);
          if (!canvas || !canvas.parentElement) return null;
          const wrap = canvas.parentElement;
          let emptyEl = wrap.querySelector(".ps-chart-empty");
          if (msg) {
            canvas.style.display = "none";
            if (!emptyEl) {
              emptyEl = document.createElement("div");
              emptyEl.className = "ps-chart-empty";
              wrap.appendChild(emptyEl);
            }
            emptyEl.textContent = msg;
            return null;
          }
          if (emptyEl) emptyEl.remove();
          canvas.style.display = "";
          return canvas;
        };

        const destroyNbChart = (key) => {
          if (ChartInstances[key]) {
            ChartInstances[key].destroy();
            ChartInstances[key] = null;
          }
        };

        const PLOT_GRID = "rgba(15, 23, 42, 0.07)";
        const PLOT_TICK = "#475569";
        const truncateLabel = (s, maxLen = 34) => {
          const str = String(s || "");
          return str.length > maxLen ? `${str.slice(0, maxLen - 1)}…` : str;
        };

        const renderHorizontalPlotBar = (
          instanceKey,
          canvasId,
          rows,
          getLabel,
          getValue,
          getColor,
          valueLabel,
          tooltipSuffix = "",
        ) => {
          destroyNbChart(instanceKey);
          if (!rows || rows.length === 0) {
            setCanvasEmpty(canvasId, i18n.noDataAvailable || "No data available");
            return;
          }
          const canvas = setCanvasEmpty(canvasId, null);
          if (!canvas) return;
          const fullLabels = rows.map((r) => String(getLabel(r) || "-"));
          const shortLabels = fullLabels.map((l) => truncateLabel(l, 32));
          const values = rows.map((r) => Number(getValue(r)) || 0);
          const bgColors = rows.map((r, idx) => getColor(r, idx));

          ChartInstances[instanceKey] = new Chart(canvas.getContext("2d"), {
            type: "bar",
            data: {
              labels: shortLabels,
              datasets: [
                {
                  label: valueLabel,
                  data: values,
                  backgroundColor: bgColors,
                  borderRadius: 3,
                  borderSkipped: false,
                  barPercentage: 0.72,
                  categoryPercentage: 0.82,
                },
              ],
            },
            options: {
              responsive: true,
              maintainAspectRatio: false,
              indexAxis: "y",
              plugins: {
                legend: { display: false },
                tooltip: {
                  callbacks: {
                    title: (items) => {
                      const idx = items?.[0]?.dataIndex ?? 0;
                      return fullLabels[idx] || "";
                    },
                    label: (ctx) => {
                      const suffix = tooltipSuffix ? ` ${tooltipSuffix}` : "";
                      return ` ${Number(ctx.parsed.x || 0).toLocaleString()}${suffix}`;
                    },
                  },
                },
              },
              scales: {
                x: {
                  beginAtZero: true,
                  border: { display: false },
                  grid: { color: PLOT_GRID },
                  ticks: { precision: 0, color: PLOT_TICK, font: { size: 11 } },
                },
                y: {
                  border: { display: false },
                  grid: { display: false },
                  ticks: { autoSkip: false, color: "#1e293b", font: { size: 11.5 } },
                },
              },
            },
          });
        };

        // 1. Annual Output & Citations dual Plot-style chart
        const annualSeries = report.annualSeries || [];
        destroyNbChart("nbAnnual");
        if (annualSeries.length === 0) {
          setCanvasEmpty("nbAnnualChart", i18n.noAnnualData || "No annual data available");
        } else {
          const annualCanvas = setCanvasEmpty("nbAnnualChart", null);
          if (annualCanvas) {
            ChartInstances.nbAnnual = new Chart(annualCanvas.getContext("2d"), {
              type: "bar",
              data: {
                labels: annualSeries.map((r) => r.year),
                datasets: [
                  {
                    type: "bar",
                    label: i18n.nbWorksPublished || "Works published",
                    data: annualSeries.map((r) => r.works),
                    backgroundColor: "rgba(139, 38, 53, 0.78)",
                    borderColor: "#8b2635",
                    borderWidth: 0,
                    borderRadius: 3,
                    yAxisID: "y",
                  },
                  {
                    type: "line",
                    label: i18n.nbTotalCitations || "Citations",
                    data: annualSeries.map((r) => r.citations),
                    borderColor: "#2563eb",
                    backgroundColor: "rgba(37, 99, 235, 0.1)",
                    borderWidth: 2.2,
                    tension: 0.28,
                    pointRadius: 3,
                    pointBackgroundColor: "#2563eb",
                    yAxisID: "y1",
                  },
                ],
              },
              options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: { mode: "index", intersect: false },
                plugins: {
                  legend: {
                    position: "top",
                    align: "end",
                    labels: { boxWidth: 12, usePointStyle: true, color: PLOT_TICK, font: { size: 12 } },
                  },
                },
                scales: {
                  x: {
                    border: { display: false },
                    grid: { display: false },
                    ticks: { color: PLOT_TICK, font: { size: 11 } },
                  },
                  y: {
                    beginAtZero: true,
                    position: "left",
                    border: { display: false },
                    grid: { color: PLOT_GRID },
                    ticks: { precision: 0, color: PLOT_TICK, font: { size: 11 } },
                  },
                  y1: {
                    beginAtZero: true,
                    position: "right",
                    border: { display: false },
                    grid: { drawOnChartArea: false },
                    ticks: { precision: 0, color: "#2563eb", font: { size: 11 } },
                  },
                },
              },
            });
          }
        }
        const annualNote = document.getElementById("nbAnnualNote");
        if (annualNote) {
          annualNote.textContent = `${i18n.nbActiveYears || "Active publication years"}: ${ind.activeYearsCount || 0}  ·  ${i18n.nbPrimaryTopic || "Primary topic"}: ${ind.topTopicName || "-"}`;
        }

        // 2. Open Access Route Breakdown (horizontal bar Plot)
        const oaMap = report.oaBreakdown || {};
        const oaPalette = {
          diamond: { label: i18n.oaDiamond || "Diamond", color: "#0d9488" },
          gold: { label: i18n.oaGold || "Gold", color: "#eab308" },
          hybrid: { label: i18n.oaHybrid || "Hybrid", color: "#f97316" },
          green: { label: i18n.oaGreen || "Green", color: "#16a34a" },
          bronze: { label: i18n.oaBronze || "Bronze", color: "#a855f7" },
          closed: { label: i18n.oaClosed || "Closed", color: "#94a3b8" },
        };
        const oaRows = Object.keys(oaPalette)
          .map((key) => ({
            key,
            label: oaPalette[key].label,
            color: oaPalette[key].color,
            count: Number(oaMap[key] || 0),
          }))
          .filter((r) => r.count > 0)
          .sort((a, b) => b.count - a.count);
        renderHorizontalPlotBar(
          "nbOa",
          "nbOaChart",
          oaRows,
          (r) => r.label,
          (r) => r.count,
          (r) => r.color,
          i18n.articles || "Articles",
          i18n.articles || "articles",
        );
        const oaNote = document.getElementById("nbOaNote");
        if (oaNote) {
          const totalOa = oaRows.reduce((s, r) => s + r.count, 0);
          oaNote.textContent = `${i18n.nbOaCoverage || "Open Access rate"}: ${ind.openAccessPct ?? 0}%  ·  ${totalOa.toLocaleString()} ${(i18n.articlesAnalyzed || "articles analyzed").toLowerCase()}`;
        }

        // 3. Editorial Endogamy / Self-Citation Doughnut (chartEditorialEndogamy)
        destroyNbChart("nbSelfCitation");
        const extVal = Number(ind.externalCitations || 0);
        const selfVal = Number(ind.selfCitations || 0);
        if (extVal === 0 && selfVal === 0) {
          setCanvasEmpty("nbSelfCitationChart", i18n.noCitationData || "No citation data");
        } else {
          const selfCanvas = setCanvasEmpty("nbSelfCitationChart", null);
          if (selfCanvas) {
            ChartInstances.nbSelfCitation = new Chart(selfCanvas.getContext("2d"), {
              type: "doughnut",
              data: {
                labels: [
                  i18n.nbExternalCitations || "External citations",
                  i18n.nbSelfCitations || "Self-citations",
                ],
                datasets: [
                  {
                    data: [extVal, selfVal],
                    backgroundColor: ["#0f766e", "#f59e0b"],
                    borderWidth: 2,
                    borderColor: "#fff",
                  },
                ],
              },
              options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: "62%",
                plugins: {
                  legend: {
                    position: "bottom",
                    labels: { boxWidth: 12, usePointStyle: true, color: PLOT_TICK, font: { size: 12 } },
                  },
                },
              },
            });
          }
        }
        const selfNote = document.getElementById("nbSelfCitationNote");
        if (selfNote) {
          selfNote.textContent = `${i18n.nbSelfCitationRate || "Self-citation rate"}: ${ind.selfCitationRatePct || 0}%  ·  ${(ind.citingSourcesCount || 0).toLocaleString()} ${i18n.nbSources || "sources"}  ·  ${(ind.citingCountriesCount || 0).toLocaleString()} ${i18n.nbCountries || "countries"}`;
        }

        // 4. Most Productive Authors (chartAuthors)
        const authorsRows = (report.topAuthors || []).slice(0, 10);
        renderHorizontalPlotBar(
          "nbAuthors",
          "nbAuthorsChart",
          authorsRows,
          (a) => a.name,
          (a) => a.works,
          (_, idx) => (idx < 3 ? "#8b2635" : "#4269d0"),
          i18n.publications || "Works",
          i18n.publications || "works",
        );
        const authorsNote = document.getElementById("nbAuthorsNote");
        if (authorsNote) {
          authorsNote.textContent = `${i18n.nbUniqueAuthors || "Unique authors sampled"}: ${(ind.uniqueAuthorsSampled || 0).toLocaleString()}  ·  Top ${authorsRows.length}`;
        }

        // 5. Lotka's Law chart (chartLotka)
        const lotkaData = report.lotkaDistribution || [];
        destroyNbChart("nbLotka");
        if (lotkaData.length === 0) {
          setCanvasEmpty("nbLotkaChart", i18n.noAuthorsData || "No author data available");
        } else {
          const lotkaCanvas = setCanvasEmpty("nbLotkaChart", null);
          if (lotkaCanvas) {
            ChartInstances.nbLotka = new Chart(lotkaCanvas.getContext("2d"), {
              type: "bar",
              data: {
                labels: lotkaData.map((d) => `${d.publications} pub`),
                datasets: [
                  {
                    type: "bar",
                    label: i18n.nbObservedAuthors || "Observed authors",
                    data: lotkaData.map((d) => d.observedAuthors),
                    backgroundColor: "rgba(139, 38, 53, 0.82)",
                    borderRadius: 3,
                  },
                  {
                    type: "line",
                    label: i18n.nbLotkaTheoretical || "Lotka (1/n²)",
                    data: lotkaData.map((d) => d.theoreticalAuthors),
                    borderColor: "#0f766e",
                    borderDash: [5, 4],
                    borderWidth: 2,
                    tension: 0.25,
                    pointRadius: 3,
                  },
                ],
              },
              options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: "top",
                    align: "end",
                    labels: { boxWidth: 12, usePointStyle: true, color: PLOT_TICK, font: { size: 11.5 } },
                  },
                },
                scales: {
                  x: { border: { display: false }, grid: { display: false }, ticks: { color: PLOT_TICK } },
                  y: { beginAtZero: true, border: { display: false }, grid: { color: PLOT_GRID }, ticks: { precision: 0, color: PLOT_TICK } },
                },
              },
            });
          }
        }
        const lotkaNote = document.getElementById("nbLotkaNote");
        if (lotkaNote) {
          lotkaNote.textContent = `${i18n.nbUniqueAuthors || "Unique authors sampled"}: ${(ind.uniqueAuthorsSampled || 0).toLocaleString()}  ·  ${i18n.nbSinglePaperAuthors || "1-paper authors"}: ${ind.singlePaperAuthorsPct || 0}%`;
        }

        // 6. Authorships by Country (chartCountries)
        const countryRows = (report.authorsByCountry || []).slice(0, 10);
        renderHorizontalPlotBar(
          "nbCountries",
          "nbCountriesChart",
          countryRows,
          (c) => `${c.country_name} (${c.country_code})`,
          (c) => c.total_count,
          () => "#2563eb",
          i18n.authors || "Authors",
          i18n.publications || "works",
        );

        // 7. Authorships by Institution (chartInstitutions)
        const instRows = (report.authorsByInstitution || []).slice(0, 10);
        renderHorizontalPlotBar(
          "nbInstitutions",
          "nbInstitutionsChart",
          instRows,
          (i) => i.institution,
          (i) => i.total_count,
          () => "#0f766e",
          i18n.publications || "Works",
          i18n.publications || "works",
        );

        // 8. Citing Countries (chartCitationsCountries)
        const citingCountryRows = (report.citingCountries || []).slice(0, 10);
        renderHorizontalPlotBar(
          "nbCitingCountries",
          "nbCitingCountriesChart",
          citingCountryRows,
          (c) => `${c.country_name} (${c.country_code})`,
          (c) => c.citations_count,
          () => "#7c3aed",
          i18n.citations || "Citations",
          i18n.citations || "citations",
        );

        // 9. Top Citing Journals / Sources (highlighting journal self-citations)
        const citingJournalRows = (report.citingJournals || []).slice(0, 10);
        renderHorizontalPlotBar(
          "nbCitingJournals",
          "nbCitingJournalsChart",
          citingJournalRows,
          (j) => (j.isSelf ? `★ ${j.name}` : j.name),
          (j) => j.citations,
          (j) => (j.isSelf ? "#f59e0b" : "#3b82f6"),
          i18n.citations || "Citations",
          i18n.citations || "citations",
        );

        // 10. UN SDGs chart (chartODS) with UN SDG categorical palette
        const SDG_COLORS = [
          "#e5243b", "#dda63a", "#4c9f38", "#c5192d", "#ff3a21",
          "#26bde2", "#fcc30b", "#a21942", "#fd6925", "#dd1367",
          "#fd9d24", "#bf8b2e", "#3f7e44", "#0a97d9", "#56c02b",
          "#00689d", "#19486a",
        ];
        const sdgData = (report.sdgDistribution || []).slice(0, 10);
        renderHorizontalPlotBar(
          "nbSdg",
          "nbSdgChart",
          sdgData,
          (s) => s.name,
          (s) => s.count,
          (s, idx) => {
            const num = parseInt(String(s.id || "").replace(/\D/g, ""), 10);
            if (num >= 1 && num <= 17) return SDG_COLORS[num - 1];
            return SDG_COLORS[idx % SDG_COLORS.length];
          },
          i18n.nbWorksIndexed || "Works",
          i18n.publications || "works",
        );

        // 11. Top Research Topics chart
        const topicsData = (report.topics || []).slice(0, 10);
        renderHorizontalPlotBar(
          "nbTopics",
          "nbTopicsChart",
          topicsData,
          (t) => t.name,
          (t) => t.count,
          (_, idx) => (idx === 0 ? "#8b2635" : "#475569"),
          i18n.articles || "Articles",
          i18n.articles || "articles",
        );

        // Top Cited Works table
        const works = report.topCitedWorks || [];
        if (works.length === 0) {
          tbody.innerHTML = `<tr><td colspan="6" class="ps-empty-message">${i18n.noCitationData || "No citation data"}</td></tr>`;
        } else {
          tbody.innerHTML = "";
          works.forEach((w, idx) => {
            const row = tbody.insertRow();
            row.insertCell(0).textContent = idx + 1;
            const titleCell = row.insertCell(1);
            const href = safeExternalUrl(w.url || w.doi);
            titleCell.innerHTML = href
              ? `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(w.title)}</a>`
              : escapeHtml(w.title);
            row.insertCell(2).textContent = w.authors || "-";
            row.insertCell(3).textContent = w.year || "-";
            const oaCell = row.insertCell(4);
            const oaSafe = String(w.oaStatus || "unknown").toLowerCase().replace(/[^a-z]/g, "");
            oaCell.innerHTML = `<span class="ps-oa-label oa-${oaSafe}">${escapeHtml(w.oaStatus || "unknown")}</span>`;
            const citCell = row.insertCell(5);
            citCell.className = "ps-cell-bold-right";
            citCell.textContent = (w.citations || 0).toLocaleString();
          });
        }
      } catch (error) {
        if (error && error.code === "STALE_REQUEST") return;
        console.error("Error rendering Bibliometric Notebook:", error);
        bannerEl.innerHTML = `<div class="ps-error-message">${escapeHtml(i18n.errorLoading || "Error loading OpenAlex data")}</div>`;
      } finally {
        Utils.hideLoadingIndicator();
      }
    },
  };

  PS.AuthorStats = AuthorStats;
  PS.Impact = Impact;
})();
