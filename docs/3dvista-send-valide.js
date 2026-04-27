var EMAILJS_USER_ID = "nsPofRm3qrcRhxgTA";
var SERVICE_ID = "service_lkkwp4f";
var TEMPLATE_ID = "template_74maygs";
var TO_EMAIL = "antoinegillesapb@gmail.com";

console.log("[QCM] Script demarre");

var report = window._qcmReport;
console.log("[QCM] report :", JSON.stringify(report));

function escapeHtml(str) {
  return String(str == null ? "" : str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function formatTime(seconds) {
  var s = Number(seconds || 0);
  var mm = String(Math.floor(s / 60));
  while (mm.length < 2) mm = "0" + mm;
  var ss = String(s % 60);
  while (ss.length < 2) ss = "0" + ss;
  return mm + ":" + ss;
}

function buildMailHtml(data) {
  console.log("[QCM] buildMailHtml - completed:", data && data.completed, "elapsedTime:", data && data.elapsedTime);
  var completed = data && data.completed ? "Oui" : "Non";
  var elapsed = formatTime(data && data.elapsedTime);
  var scores = (data && Array.isArray(data.scores)) ? data.scores : [];
  var questions = (data && Array.isArray(data.questions)) ? data.questions : [];
  console.log("[QCM] scores:", scores.length, "questions:", questions.length);

  var total = questions.length;
  var correctCount = 0;
  for (var i = 0; i < questions.length; i++) {
    if (questions[i] && questions[i].isCorrect) correctCount++;
  }
  console.log("[QCM] correctCount:", correctCount, "/", total);

  var scoresRows = "";
  if (scores.length) {
    for (var j = 0; j < scores.length; j++) {
      var sc = scores[j] || {};
      console.log("[QCM] score[" + j + "] :", sc.name, "=", sc.value);
      scoresRows +=
        "<tr>" +
        "<td style=\"padding:8px 10px;border-top:1px solid #e5e7eb\">" + escapeHtml(sc.name) + "</td>" +
        "<td style=\"padding:8px 10px;border-top:1px solid #e5e7eb;text-align:right;font-weight:700\">" + escapeHtml(sc.value) + "</td>" +
        "</tr>";
    }
  } else {
    console.log("[QCM] aucun score");
    scoresRows = "<tr><td colspan=\"2\" style=\"padding:8px 10px;color:#6b7280\">Aucun score disponible.</td></tr>";
  }

  var questionsHtml = "";
  if (questions.length) {
    for (var k = 0; k < questions.length; k++) {
      var q = questions[k] || {};
      var color = q.isCorrect ? "#065f46" : "#991b1b";
      var label = q.isCorrect ? "Correct" : "Incorrect";
      console.log("[QCM] Q" + (k + 1) + " :", q.question, "| user:", q.userAnswer, "| correct:", q.correctAnswer, "| isCorrect:", q.isCorrect);
      questionsHtml +=
        "<div style=\"border-top:1px solid #e5e7eb;padding-top:12px;margin-top:12px\">" +
        "<div style=\"font-weight:700;margin-bottom:6px\">Q" + (k + 1) + ". " + escapeHtml(q.question) + "</div>" +
        "<div><b>Votre réponse :</b> " + escapeHtml(q.userAnswer || "-") + "</div>" +
        "<div><b>Réponse correcte :</b> " + escapeHtml(q.correctAnswer || "-") + "</div>" +
        "<div><b>Résultat :</b> <span style=\"font-weight:700;color:" + color + "\">" + label + "</span></div>" +
        "</div>";
    }
  } else {
    console.log("[QCM] aucune question");
    questionsHtml = "<div style=\"color:#6b7280\">Aucune question fournie.</div>";
  }

  var html = (
    "<div style=\"border:1px solid #e5e7eb;border-radius:8px;padding:16px\">" +
    "<div style=\"font-size:16px;font-weight:700;margin-bottom:10px\">Résultats du QCM</div>" +
    "<div style=\"font-size:13px;margin-bottom:12px\">" +
    "<div><b>Terminé :</b> " + completed + "</div>" +
    "<div><b>Temps :</b> " + escapeHtml(elapsed) + "</div>" +
    "<div><b>Bonnes réponses :</b> " + correctCount + "/" + total + "</div>" +
    "</div>" +
    "<div style=\"margin-top:12px\">" +
    "<div style=\"font-weight:700;margin-bottom:6px\">Scores</div>" +
    "<table style=\"width:100%;border-collapse:collapse;font-size:13px\">" +
    "<tr>" +
    "<th style=\"text-align:left;padding:8px 10px;background:#f9fafb;border:1px solid #e5e7eb\">#</th>" +
    "<th style=\"text-align:right;padding:8px 10px;background:#f9fafb;border:1px solid #e5e7eb\">Valeur</th>" +
    "</tr>" +
    scoresRows +
    "</table>" +
    "</div>" +
    "<div style=\"margin-top:14px\">" +
    "<div style=\"font-weight:700;margin-bottom:6px\">Détail des questions</div>" +
    questionsHtml +
    "</div>" +
    "</div>"
  );
  console.log("[QCM] HTML construit, longueur :", html.length);
  return html;
}

function doSend(mailHtml) {
  console.log("[QCM] emailjs.init...");
  emailjs.init(EMAILJS_USER_ID);
  console.log("[QCM] emailjs.send vers", TO_EMAIL);
  emailjs.send(SERVICE_ID, TEMPLATE_ID, {
    to_email: TO_EMAIL,
    mail_html: mailHtml
  }).then(function (res) {
    console.log("[QCM] Email envoye :", res);
  }, function (err) {
    console.error("[QCM] Erreur envoi :", err);
  });
}

function sendEmail(data) {
  var mailHtml = buildMailHtml(data);
  if (typeof emailjs !== "undefined") {
    console.log("[QCM] emailjs deja charge, envoi direct");
    doSend(mailHtml);
    return;
  }
  console.log("[QCM] chargement emailjs depuis CDN...");
  var script = document.createElement("script");
  script.src = "https://cdn.jsdelivr.net/npm/emailjs-com@3/dist/email.min.js";
  script.onload = function () {
    console.log("[QCM] emailjs charge, envoi...");
    doSend(mailHtml);
  };
  script.onerror = function () {
    console.error("[QCM] impossible de charger emailjs");
  };
  document.head.appendChild(script);
}

console.log("[QCM] appel sendEmail...");
sendEmail(report);
