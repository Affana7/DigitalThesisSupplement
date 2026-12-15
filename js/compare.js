(function () {
  var skies = {
    clear: { el: "Πλήρης ηλιοφάνεια", en: "Clear sky" },
    real: { el: "Πραγματική ηλιοφάνεια (R)", en: "Real sky" }
  };
  var layouts = {
    Opt0: { el: "Πύργος στον ασβεστοποιητή", en: "Tower at the calciner" },
    Opt1: { el: "Βέλτιστη θέση πύργου", en: "Best tower location" },
    Opt2: { el: "Βέλτιστη θέση πύργου και μέγεθος ηλιοστατών", en: "Best tower location and helio size" }
  };

  function scenario(id, opt, sky, height, pifTj, pifDemand, pifTco2, pifEmit, parTj, parDemand, parTco2, parEmit, ratio) {
    return {
      id: id,
      opt: opt,
      sky: sky,
      height: height,
      pifTj: pifTj,
      pifDemand: pifDemand,
      pifTco2: pifTco2,
      pifEmit: pifEmit,
      parTj: parTj,
      parDemand: parDemand,
      parTco2: parTco2,
      parEmit: parEmit,
      ratio: ratio
    };
  }

  /* Tables 10–15 of the diploma. Each entry is [value, printed decimals]. */
  var scenarios = [
    scenario("opt0-clear-50", "Opt0", "clear", 50, [2577.24, 2], [31, 0], [210225.2, 1], [11, 0], [1194.132, 3], [14, 0], [97405.21, 2], [5.2, 1], [46, 0]),
    scenario("opt0-clear-100", "Opt0", "clear", 100, [2577.24, 2], [31, 0], [210225.2, 1], [11, 0], [1025.7, 1], [12, 0], [83665.2, 1], [4.4, 1], [40, 0]),
    scenario("opt0-clear-150", "Opt0", "clear", 150, [2577.24, 2], [31, 0], [210225.2, 1], [11, 0], [792.78, 2], [9.5, 1], [64666.8, 1], [3.4, 1], [31, 0]),
    scenario("opt1-clear-50", "Opt1", "clear", 50, [2577.24, 2], [31, 0], [210225.2, 1], [11, 0], [1274.43, 2], [15, 0], [103955.5, 1], [5.5, 1], [49, 0]),
    scenario("opt1-clear-100", "Opt1", "clear", 100, [2577.24, 2], [31, 0], [210225.2, 1], [11, 0], [1194.92, 2], [14, 0], [97469.3, 1], [5.2, 1], [46, 0]),
    scenario("opt1-clear-150", "Opt1", "clear", 150, [2577.24, 2], [31, 0], [210225.2, 1], [11, 0], [1040.04, 2], [12, 0], [84836.0, 1], [4.5, 1], [40, 0]),
    scenario("opt2-clear-50", "Opt2", "clear", 50, [2587.07, 2], [31, 0], [211026.8, 1], [11, 0], [1277.3, 1], [15, 0], [104192.9, 1], [5.5, 1], [49, 0]),
    scenario("opt2-clear-100", "Opt2", "clear", 100, [2587.07, 2], [31, 0], [211026.8, 1], [11, 0], [1195.7, 1], [14, 0], [97530.9, 1], [5.2, 1], [46, 0]),
    scenario("opt2-clear-150", "Opt2", "clear", 150, [2587.07, 2], [31, 0], [211026.8, 1], [11, 0], [1040.3, 1], [12, 0], [84858.8, 1], [4.5, 1], [40, 0]),
    scenario("opt0-real-50", "Opt0", "real", 50, [1766.70, 2], [21, 0], [144109.31, 2], [7.6, 1], [821.59, 2], [10, 0], [67016.9, 1], [3.5, 1], [47, 0]),
    scenario("opt0-real-100", "Opt0", "real", 100, [1766.70, 2], [21, 0], [144109.31, 2], [7.6, 1], [708.50, 2], [8.5, 1], [57792.0, 1], [3.1, 1], [40, 0]),
    scenario("opt0-real-150", "Opt0", "real", 150, [1766.70, 2], [21, 0], [144109.31, 2], [7.6, 1], [551.06, 2], [6.6, 1], [44949.5, 1], [2.4, 1], [31, 0]),
    scenario("opt1-real-50", "Opt1", "real", 50, [1766.70, 2], [21, 0], [144109.31, 2], [7.6, 1], [879.15, 2], [11, 0], [71712.2, 1], [3.8, 1], [50, 0]),
    scenario("opt1-real-100", "Opt1", "real", 100, [1766.70, 2], [21, 0], [144109.31, 2], [7.6, 1], [829.38, 2], [10, 0], [67652.3, 1], [3.6, 1], [47, 0]),
    scenario("opt1-real-150", "Opt1", "real", 150, [1766.70, 2], [21, 0], [144109.31, 2], [7.6, 1], [726.15, 2], [8.7, 1], [59231.9, 1], [3.1, 1], [41, 0]),
    scenario("opt2-real-50", "Opt2", "real", 50, [1773.43, 2], [21, 0], [144658.77, 2], [7.7, 1], [881.17, 2], [11, 0], [71877.2, 1], [3.8, 1], [50, 0]),
    scenario("opt2-real-100", "Opt2", "real", 100, [1773.43, 2], [21, 0], [144658.77, 2], [7.7, 1], [829.90, 2], [10, 0], [67695.0, 1], [3.6, 1], [47, 0]),
    scenario("opt2-real-150", "Opt2", "real", 150, [1773.43, 2], [21, 0], [144658.77, 2], [7.7, 1], [726.38, 2], [8.7, 1], [59250.4, 1], [3.1, 1], [41, 0])
  ];

  var byId = {};
  scenarios.forEach(function (item) { byId[item.id] = item; });

  var rows = [
    { el: "Ενέργεια στο πεδίο", en: "Energy on the field", key: "pifTj", unit: "TJ" },
    { el: "Μερίδιο ζήτησης (πεδίο)", en: "Share of demand (field)", key: "pifDemand", unit: "%" },
    { el: "Μείωση εκπομπών tCO₂ (πεδίο)", en: "Reduction in tCO₂ (field)", key: "pifTco2", unit: "tons" },
    { el: "Μερίδιο εκπομπών (πεδίο)", en: "Share of emissions (field)", key: "pifEmit", unit: "%" },
    { el: "Ενέργεια στον δέκτη", en: "Energy at the receiver", key: "parTj", unit: "TJ" },
    { el: "Μερίδιο ζήτησης (δέκτης)", en: "Share of demand (receiver)", key: "parDemand", unit: "%" },
    { el: "Μείωση εκπομπών tCO₂ (δέκτης)", en: "Reduction in tCO₂ (receiver)", key: "parTco2", unit: "tons" },
    { el: "Μερίδιο εκπομπών (δέκτης)", en: "Share of emissions (receiver)", key: "parEmit", unit: "%" },
    { el: "Ενέργεια δέκτη προς ενέργεια πεδίου", en: "Receiver over field", key: "ratio", unit: "%" }
  ];

  function lang() {
    return document.documentElement.lang === "en" ? "en" : "el";
  }

  function fmt(pair, code) {
    return new Intl.NumberFormat(code === "en" ? "en-US" : "el-GR", {
      minimumFractionDigits: pair[1],
      maximumFractionDigits: pair[1]
    }).format(pair[0]);
  }

  function buttonLabel(item) {
    return item.opt + (item.sky === "real" ? ":R" : "") + " · " + item.height + " m";
  }

  function delta(here, there, code) {
    var diff = here[0] - there[0];
    var digits = Math.max(here[1], there[1]);
    var step = Math.pow(10, -digits) / 2;
    if (Math.abs(diff) < step) return "";
    var text = new Intl.NumberFormat(code === "en" ? "en-US" : "el-GR", {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
      signDisplay: "always"
    }).format(diff);
    return text;
  }

  function buildBar(pane) {
    var bar = document.createElement("div");
    bar.className = "compare-groups";
    ["clear", "real"].forEach(function (sky) {
      var group = document.createElement("div");
      group.className = "compare-group";
      var label = document.createElement("p");
      label.dataset.sky = sky;
      group.appendChild(label);
      scenarios.filter(function (item) { return item.sky === sky; }).forEach(function (item) {
        var button = document.createElement("button");
        button.type = "button";
        button.dataset.id = item.id;
        button.textContent = buttonLabel(item);
        button.addEventListener("click", function () {
          pane.dataset.scenario = item.id;
          render();
          button.focus();
        });
        group.appendChild(button);
      });
      bar.appendChild(group);
    });
    pane.appendChild(bar);
    var head = document.createElement("div");
    head.className = "compare-head";
    pane.appendChild(head);
    var table = document.createElement("table");
    table.className = "compare-rows";
    pane.appendChild(table);
  }

  function render() {
    var code = lang();
    var panes = document.querySelectorAll(".compare-pane");
    panes.forEach(function (pane) {
      if (!pane.querySelector(".compare-groups")) buildBar(pane);
      var chosen = byId[pane.dataset.scenario] || scenarios[0];
      var otherPane = pane === panes[0] ? panes[1] : panes[0];
      var other = byId[otherPane.dataset.scenario] || scenarios[0];
      pane.querySelectorAll(".compare-group p").forEach(function (label) {
        label.textContent = skies[label.dataset.sky][code];
      });
      pane.querySelectorAll(".compare-group button").forEach(function (button) {
        var on = button.dataset.id === chosen.id;
        button.setAttribute("aria-pressed", on ? "true" : "false");
      });
      var head = pane.querySelector(".compare-head");
      head.innerHTML = "<b>" + buttonLabel(chosen) + "</b><span>" + layouts[chosen.opt][code] + " · " + skies[chosen.sky][code] + "</span>";
      var body = rows.map(function (row) {
        var change = delta(chosen[row.key], other[row.key], code);
        var unit = row.unit === "%" ? "%" : " " + row.unit;
        var extra = change ? "<span class=\"delta\">" + change + unit + "</span>" : "";
        return "<tr><th scope=\"row\">" + row[code] + "</th><td>" + fmt(chosen[row.key], code) + unit + extra + "</td></tr>";
      }).join("");
      pane.querySelector("table").innerHTML = body;
    });
  }

  if (!document.querySelector(".compare")) return;
  render();
  document.addEventListener("hts-lang", render);
})();
