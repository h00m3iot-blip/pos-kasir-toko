  var req = (e && e.parameter && e.parameter.tabel) ? String(e.parameter.tabel).trim() : "Produk";
  var reqLow = req.toLowerCase();

  // 2. Endpoint Khusus yang Tidak Bergantung pada Nama Tab Persis
  if (reqLow == "pin_owner") {
    var shPO = ss.getSheetByName("Akses_Sales");
    if (!shPO) return ContentService.createTextOutput("1234").setMimeType(ContentService.MimeType.TEXT);
    var rowsPO = shPO.getDataRange().getValues();
    for (var p = 1; p < rowsPO.length; p++) {
      if (String(rowsPO[p][0] || "").trim().toUpperCase() == "OWNER") {
        var pinO = String(rowsPO[p][1] || "1234").replace(/^'+/, "").trim();
        return ContentService.createTextOutput(pinO || "1234").setMimeType(ContentService.MimeType.TEXT);
      }
    }
    return ContentService.createTextOutput("1234").setMimeType(ContentService.MimeType.TEXT);
  }

  if (reqLow == "status_riwayat_so") {
    var shSR = ss.getSheetByName("Sales_Order");
    if (!shSR) return ContentService.createTextOutput("").setMimeType(ContentService.MimeType.TEXT);
    var rowsSR = shSR.getDataRange().getValues();
    var outSR = [];
    var startIdx = Math.max(1, rowsSR.length - 100);
    for (var i = startIdx; i < rowsSR.length; i++) {
      var idS = String(rowsSR[i][0] || "").trim();
      var stS = String(rowsSR[i][7] || "BARU").trim().toUpperCase();
      var ketS = String(rowsSR[i][9] || "").trim();
      if (idS) outSR.push(idS + ";" + stS + ";" + ketS);
    }
    return ContentService.createTextOutput(outSR.join("\n")).setMimeType(ContentService.MimeType.TEXT);
  }

  if (reqLow == "tracking_sales" || reqLow == "trackingsales") {
    var shT = ss.getSheetByName("Tracking_Sales");
    if (!shT) return ContentService.createTextOutput("").setMimeType(ContentService.MimeType.TEXT);
    var dataT = shT.getDataRange().getValues();
    var outT = [];
    for (var i = 1; i < dataT.length; i++) {
      var wktT = (dataT[i][1] instanceof Date)
        ? Utilities.formatDate(dataT[i][1], "Asia/Jakarta", "yyyy-MM-dd HH:mm:ss")
        : String(dataT[i][1] || "").trim();
      outT.push([
        String(dataT[i][0] || "").trim(),
        wktT,
        String(dataT[i][2] || "-").trim(),
        String(dataT[i][3] || "ONLINE").trim()
      ].join(";"));
    }
    return ContentService.createTextOutput(outT.join("\n")).setMimeType(ContentService.MimeType.TEXT);
  }

  if (reqLow == "kunjungan_sales" || reqLow == "kunjungansales") {
    var shKJ = ss.getSheetByName("Kunjungan_Sales");
    if (!shKJ) return ContentService.createTextOutput("").setMimeType(ContentService.MimeType.TEXT);
    var dataKJ = shKJ.getDataRange().getValues();
    var outKJ = [];
    for (var i = 1; i < dataKJ.length; i++) {
      var wktKJ = (dataKJ[i][0] instanceof Date)
        ? Utilities.formatDate(dataKJ[i][0], "Asia/Jakarta", "yyyy-MM-dd HH:mm:ss")
        : String(dataKJ[i][0] || "").trim();
      outKJ.push([
        wktKJ,
        String(dataKJ[i][1] || "").trim(),
        String(dataKJ[i][2] || "").trim(),
        String(dataKJ[i][3] || "").trim(),
        String(dataKJ[i][4] || "-").trim(),
        String(dataKJ[i][5] || "-").trim()
      ].join(";"));
    }
    return ContentService.createTextOutput(outKJ.join("\n")).setMimeType(ContentService.MimeType.TEXT);
  }
