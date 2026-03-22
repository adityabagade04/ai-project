import os
from datetime import datetime
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import cm
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
from reportlab.lib.enums import TA_CENTER, TA_LEFT

REPORTS_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "reports")

SEVERITY_COLORS = {
    "MINOR": colors.HexColor("#27ae60"),
    "MODERATE": colors.HexColor("#f39c12"),
    "MAJOR": colors.HexColor("#e74c3c"),
}

SEVERITY_LABELS = {
    "MINOR": "MINOR — Home Care Advised",
    "MODERATE": "MODERATE — Doctor Visit Recommended",
    "MAJOR": "MAJOR — Urgent Medical Attention Required",
}


def generate_pdf(session_id: str, messages: list, severity: str, summary: str, recommendation: str) -> str:
    os.makedirs(REPORTS_DIR, exist_ok=True)
    pdf_path = os.path.join(REPORTS_DIR, f"{session_id}.pdf")

    doc = SimpleDocTemplate(
        pdf_path,
        pagesize=A4,
        rightMargin=2 * cm,
        leftMargin=2 * cm,
        topMargin=2 * cm,
        bottomMargin=2 * cm,
    )

    styles = getSampleStyleSheet()
    story = []

    # ── Header ────────────────────────────────────────────────────────────────
    header_style = ParagraphStyle(
        "Header",
        parent=styles["Heading1"],
        fontSize=22,
        textColor=colors.HexColor("#2c3e50"),
        alignment=TA_CENTER,
        spaceAfter=4,
    )
    sub_header_style = ParagraphStyle(
        "SubHeader",
        parent=styles["Normal"],
        fontSize=10,
        textColor=colors.HexColor("#7f8c8d"),
        alignment=TA_CENTER,
        spaceAfter=2,
    )

    story.append(Paragraph("MediAssist AI", header_style))
    story.append(Paragraph("Automated Medical Triage Report", sub_header_style))
    story.append(Paragraph(f"Generated: {datetime.now().strftime('%B %d, %Y at %I:%M %p')}", sub_header_style))
    story.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor("#bdc3c7"), spaceAfter=12))

    # ── Session Info ───────────────────────────────────────────────────────────
    story.append(Paragraph(f"<b>Session ID:</b> {session_id}", styles["Normal"]))
    story.append(Spacer(1, 12))

    # ── Severity Badge ─────────────────────────────────────────────────────────
    sev_color = SEVERITY_COLORS.get(severity, colors.gray)
    sev_label = SEVERITY_LABELS.get(severity, severity)

    severity_style = ParagraphStyle(
        "SeverityBadge",
        parent=styles["Normal"],
        fontSize=14,
        textColor=colors.white,
        alignment=TA_CENTER,
        backColor=sev_color,
        borderPadding=(8, 12, 8, 12),
        spaceAfter=16,
    )
    story.append(Paragraph(f"<b>SEVERITY LEVEL: {sev_label}</b>", severity_style))
    story.append(Spacer(1, 8))

    # ── AI Summary ─────────────────────────────────────────────────────────────
    section_title_style = ParagraphStyle(
        "SectionTitle",
        parent=styles["Heading2"],
        fontSize=13,
        textColor=colors.HexColor("#2980b9"),
        spaceBefore=12,
        spaceAfter=6,
    )
    story.append(Paragraph("AI Assessment Summary", section_title_style))
    story.append(Paragraph(summary, styles["Normal"]))
    story.append(Spacer(1, 8))

    # ── Recommendation ─────────────────────────────────────────────────────────
    story.append(Paragraph("Recommendation", section_title_style))
    rec_style = ParagraphStyle(
        "Rec",
        parent=styles["Normal"],
        backColor=colors.HexColor("#ecf0f1"),
        borderPadding=(8, 8, 8, 8),
        spaceAfter=12,
    )
    story.append(Paragraph(recommendation, rec_style))
    story.append(Spacer(1, 8))

    # ── Q&A Transcript ─────────────────────────────────────────────────────────
    story.append(Paragraph("Patient Interview Transcript", section_title_style))
    story.append(HRFlowable(width="100%", thickness=0.5, color=colors.HexColor("#bdc3c7"), spaceAfter=6))

    qa_pairs = []
    q_text = None
    for msg in messages:
        if msg["role"] == "assistant":
            # Try to parse question text from JSON stored in content
            try:
                import json
                data = json.loads(msg["content"])
                q_text = data.get("question", msg["content"])
            except Exception:
                q_text = msg["content"]
        elif msg["role"] == "user" and q_text:
            qa_pairs.append((q_text, msg["content"]))
            q_text = None

    for i, (q, a) in enumerate(qa_pairs, 1):
        q_style = ParagraphStyle(
            f"Q{i}",
            parent=styles["Normal"],
            textColor=colors.HexColor("#2c3e50"),
            spaceBefore=6,
        )
        a_style = ParagraphStyle(
            f"A{i}",
            parent=styles["Normal"],
            textColor=colors.HexColor("#27ae60"),
            leftIndent=12,
            spaceAfter=4,
        )
        story.append(Paragraph(f"<b>Q{i}:</b> {q}", q_style))
        story.append(Paragraph(f"<b>Answer:</b> {a}", a_style))

    story.append(Spacer(1, 16))
    story.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor("#bdc3c7"), spaceAfter=8))

    # ── Disclaimer ─────────────────────────────────────────────────────────────
    disclaimer_style = ParagraphStyle(
        "Disclaimer",
        parent=styles["Normal"],
        fontSize=8,
        textColor=colors.HexColor("#95a5a6"),
        alignment=TA_CENTER,
    )
    story.append(Paragraph(
        "⚕ MEDICAL DISCLAIMER: This report is generated by an AI system and is intended for informational purposes only. "
        "It does NOT constitute professional medical advice, diagnosis, or treatment. "
        "Always seek the advice of a qualified healthcare provider with any questions you may have regarding a medical condition.",
        disclaimer_style,
    ))

    doc.build(story)
    return pdf_path


STATUS_COLORS = {
    "POOR": colors.HexColor("#e74c3c"),
    "FAIR": colors.HexColor("#f39c12"),
    "GOOD": colors.HexColor("#27ae60"),
    "EXCELLENT": colors.HexColor("#2ecc71"),
}


def generate_routine_pdf(
    session_id: str,
    messages: list,
    wellness_score: int,
    status: str,
    highlights: list,
    tips: list,
    triage_suggested: bool,
) -> str:
    """Generate PDF for routine wellness check-in report."""
    os.makedirs(REPORTS_DIR, exist_ok=True)
    pdf_path = os.path.join(REPORTS_DIR, f"routine_{session_id}.pdf")

    doc = SimpleDocTemplate(
        pdf_path,
        pagesize=A4,
        rightMargin=2 * cm,
        leftMargin=2 * cm,
        topMargin=2 * cm,
        bottomMargin=2 * cm,
    )

    styles = getSampleStyleSheet()
    story = []

    # Header
    header_style = ParagraphStyle(
        "Header",
        parent=styles["Heading1"],
        fontSize=22,
        textColor=colors.HexColor("#2c3e50"),
        alignment=TA_CENTER,
        spaceAfter=4,
    )
    sub_header_style = ParagraphStyle(
        "SubHeader",
        parent=styles["Normal"],
        fontSize=10,
        textColor=colors.HexColor("#7f8c8d"),
        alignment=TA_CENTER,
        spaceAfter=2,
    )
    story.append(Paragraph("RoutineCheck AI", header_style))
    story.append(Paragraph("Daily Wellness Report", sub_header_style))
    story.append(Paragraph(f"Generated: {datetime.now().strftime('%B %d, %Y at %I:%M %p')}", sub_header_style))
    story.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor("#bdc3c7"), spaceAfter=12))

    # Session ID
    story.append(Paragraph(f"<b>Session ID:</b> {session_id}", styles["Normal"]))
    story.append(Spacer(1, 12))

    # Wellness Score Badge
    status_color = STATUS_COLORS.get(status, colors.gray)
    status_style = ParagraphStyle(
        "StatusBadge",
        parent=styles["Normal"],
        fontSize=14,
        textColor=colors.white,
        alignment=TA_CENTER,
        backColor=status_color,
        borderPadding=(8, 12, 8, 12),
        spaceAfter=16,
    )
    story.append(Paragraph(f"<b>WELLNESS SCORE: {wellness_score}/100 — {status}</b>", status_style))
    story.append(Spacer(1, 8))

    # Highlights
    section_title_style = ParagraphStyle(
        "SectionTitle",
        parent=styles["Heading2"],
        fontSize=13,
        textColor=colors.HexColor("#2980b9"),
        spaceBefore=12,
        spaceAfter=6,
    )
    if highlights:
        story.append(Paragraph("Key Observations", section_title_style))
        for h in highlights:
            story.append(Paragraph(f"• {h}", styles["Normal"]))
        story.append(Spacer(1, 8))

    # Tips
    if tips:
        story.append(Paragraph("Today's Tips", section_title_style))
        rec_style = ParagraphStyle(
            "Rec",
            parent=styles["Normal"],
            backColor=colors.HexColor("#ecf0f1"),
            borderPadding=(8, 8, 8, 8),
            spaceAfter=12,
        )
        for tip in tips:
            story.append(Paragraph(f"• {tip}", rec_style))
        story.append(Spacer(1, 8))

    # Triage suggestion
    if triage_suggested:
        story.append(Paragraph(
            "<b>Note:</b> Based on your responses, a full health check-in with the Triage Agent is recommended.",
            ParagraphStyle("TriageNote", parent=styles["Normal"], textColor=colors.HexColor("#e74c3c"), spaceAfter=12),
        ))

    # Q&A Transcript
    story.append(Paragraph("Check-in Transcript", section_title_style))
    story.append(HRFlowable(width="100%", thickness=0.5, color=colors.HexColor("#bdc3c7"), spaceAfter=6))

    qa_pairs = []
    q_text = None
    for msg in messages:
        if msg["role"] == "assistant":
            try:
                import json
                data = json.loads(msg["content"])
                q_text = data.get("question", msg["content"])
            except Exception:
                q_text = msg["content"]
        elif msg["role"] == "user" and q_text:
            qa_pairs.append((q_text, msg["content"]))
            q_text = None

    for i, (q, a) in enumerate(qa_pairs, 1):
        q_style = ParagraphStyle(f"Q{i}", parent=styles["Normal"], textColor=colors.HexColor("#2c3e50"), spaceBefore=6)
        a_style = ParagraphStyle(f"A{i}", parent=styles["Normal"], textColor=colors.HexColor("#27ae60"), leftIndent=12, spaceAfter=4)
        story.append(Paragraph(f"<b>Q{i}:</b> {q}", q_style))
        story.append(Paragraph(f"<b>Answer:</b> {a}", a_style))

    story.append(Spacer(1, 16))
    story.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor("#bdc3c7"), spaceAfter=8))

    disclaimer_style = ParagraphStyle(
        "Disclaimer",
        parent=styles["Normal"],
        fontSize=8,
        textColor=colors.HexColor("#95a5a6"),
        alignment=TA_CENTER,
    )
    story.append(Paragraph(
        "This wellness report is AI-generated and for informational purposes only. "
        "It does not replace professional medical advice.",
        disclaimer_style,
    ))

    doc.build(story)
    return pdf_path
