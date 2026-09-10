import os
from datetime import datetime
from pathlib import Path
from typing import Dict, Any, Optional

from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
from app.core.config import settings

class PDFReportService:
    @classmethod
    def generate_fitness_report(
        cls,
        user_name: str,
        user_id: int,
        profile_data: Dict[str, Any],
        metrics_data: Dict[str, Any],
        diet_data: Optional[Dict[str, Any]] = None,
        workout_data: Optional[Dict[str, Any]] = None,
        progress_data: Optional[Dict[str, Any]] = None,
        ai_recommendations: Optional[str] = None
    ) -> str:
        """Generates a professional wellness & fitness report PDF and returns relative/stored file path."""
        timestamp = datetime.utcnow().strftime("%Y%m%d_%H%M%S")
        filename = f"FitGenie_Report_User_{user_id}_{timestamp}.pdf"
        filepath = settings.REPORTS_DIR / filename

        doc = SimpleDocTemplate(
            str(filepath),
            pagesize=letter,
            rightMargin=40,
            leftMargin=40,
            topMargin=40,
            bottomMargin=40
        )

        styles = getSampleStyleSheet()

        # Custom distinct typography styles
        title_style = ParagraphStyle(
            'ReportTitle',
            parent=styles['Normal'],
            fontName='Helvetica-Bold',
            fontSize=22,
            leading=26,
            textColor=colors.HexColor("#065F46")  # Deep emerald
        )
        subtitle_style = ParagraphStyle(
            'ReportSubtitle',
            parent=styles['Normal'],
            fontName='Helvetica',
            fontSize=11,
            leading=14,
            textColor=colors.HexColor("#4B5563")
        )
        section_heading = ParagraphStyle(
            'SectionHeading',
            parent=styles['Normal'],
            fontName='Helvetica-Bold',
            fontSize=13,
            leading=17,
            textColor=colors.HexColor("#111827"),
            spaceBefore=12,
            spaceAfter=6
        )
        body_style = ParagraphStyle(
            'BodyDark',
            parent=styles['Normal'],
            fontName='Helvetica',
            fontSize=9.5,
            leading=13,
            textColor=colors.HexColor("#374151")
        )
        bold_body_style = ParagraphStyle(
            'BodyDarkBold',
            parent=body_style,
            fontName='Helvetica-Bold'
        )
        disclaimer_style = ParagraphStyle(
            'Disclaimer',
            parent=styles['Normal'],
            fontName='Helvetica-Oblique',
            fontSize=8.5,
            leading=11,
            textColor=colors.HexColor("#6B7280")
        )

        elements = []

        # Header Block
        elements.append(Paragraph("FITGENIE AI", title_style))
        elements.append(Paragraph(f"Personal Wellness & Fitness Assessment Report • Generated on {datetime.now().strftime('%B %d, %Y')}", subtitle_style))
        elements.append(Spacer(1, 10))
        elements.append(HRFlowable(width="100%", thickness=1.5, color=colors.HexColor("#10B981"), spaceAfter=15))

        # Section 1: User Profile & Body Metrics
        elements.append(Paragraph("1. User Profile & Anthropometrics", section_heading))
        
        profile_table_data = [
            [
                Paragraph("<b>Client Name:</b>", body_style), Paragraph(user_name, body_style),
                Paragraph("<b>Primary Goal:</b>", body_style), Paragraph(str(profile_data.get("fitness_goal", "Wellness")), body_style)
            ],
            [
                Paragraph("<b>Age & Sex:</b>", body_style), Paragraph(f"{profile_data.get('age', 'N/A')} yrs, {profile_data.get('gender', 'N/A')}", body_style),
                Paragraph("<b>Diet Preference:</b>", body_style), Paragraph(str(profile_data.get("diet_preference", "Vegetarian")), body_style)
            ],
            [
                Paragraph("<b>Height & Weight:</b>", body_style), Paragraph(f"{profile_data.get('height', 'N/A')} cm, {profile_data.get('weight', 'N/A')} kg", body_style),
                Paragraph("<b>Training Location:</b>", body_style), Paragraph(str(profile_data.get("workout_preference", "Home")), body_style)
            ],
            [
                Paragraph("<b>Activity Level:</b>", body_style), Paragraph(str(profile_data.get("activity_level", "Moderate")), body_style),
                Paragraph("<b>Experience Level:</b>", body_style), Paragraph(str(profile_data.get("fitness_level", "Beginner")), body_style)
            ]
        ]

        t1 = Table(profile_table_data, colWidths=[110, 150, 120, 150])
        t1.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,-1), colors.HexColor("#F9FAFB")),
            ('TEXTCOLOR', (0,0), (-1,-1), colors.HexColor("#111827")),
            ('INNERGRID', (0,0), (-1,-1), 0.5, colors.HexColor("#E5E7EB")),
            ('BOX', (0,0), (-1,-1), 1, colors.HexColor("#D1D5DB")),
            ('PADDING', (0,0), (-1,-1), 5),
        ]))
        elements.append(t1)
        elements.append(Spacer(1, 12))

        # Section 2: Calculated Energy & Metabolism Metrics
        elements.append(Paragraph("2. Energy & Metabolic Estimates", section_heading))
        metrics_table_data = [
            [
                Paragraph("<b>Estimated BMI</b>", bold_body_style),
                Paragraph("<b>BMI Classification</b>", bold_body_style),
                Paragraph("<b>Estimated BMR</b>", bold_body_style),
                Paragraph("<b>Daily TDEE</b>", bold_body_style),
                Paragraph("<b>Target Calories</b>", bold_body_style)
            ],
            [
                Paragraph(f"{metrics_data.get('bmi', 'N/A')} kg/m²", body_style),
                Paragraph(str(metrics_data.get('bmi_category', 'Normal')), body_style),
                Paragraph(f"{metrics_data.get('bmr', 'N/A')} kcal", body_style),
                Paragraph(f"{metrics_data.get('daily_calories', 'N/A')} kcal", body_style),
                Paragraph(f"<b>{metrics_data.get('target_calories', 'N/A')} kcal</b>", bold_body_style)
            ]
        ]
        t2 = Table(metrics_table_data, colWidths=[100, 120, 100, 100, 110])
        t2.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#ECFDF5")),
            ('TEXTCOLOR', (0,0), (-1,0), colors.HexColor("#065F46")),
            ('INNERGRID', (0,0), (-1,-1), 0.5, colors.HexColor("#A7F3D0")),
            ('BOX', (0,0), (-1,-1), 1, colors.HexColor("#10B981")),
            ('ALIGN', (0,0), (-1,-1), 'CENTER'),
            ('PADDING', (0,0), (-1,-1), 6),
        ]))
        elements.append(t2)
        elements.append(Spacer(1, 12))

        # Section 3: Daily Nutrition Protocol
        elements.append(Paragraph("3. Daily Nutrition & Meal Distribution", section_heading))
        if diet_data and "meals" in diet_data and diet_data["meals"]:
            diet_rows = [
                [
                    Paragraph("<b>Meal Timing</b>", bold_body_style),
                    Paragraph("<b>Recommended Food Choice</b>", bold_body_style),
                    Paragraph("<b>Calories</b>", bold_body_style),
                    Paragraph("<b>Macros (P/C/F)</b>", bold_body_style)
                ]
            ]
            for m in diet_data["meals"]:
                macros_str = f"{m.get('protein', 0)}g / {m.get('carbs', 0)}g / {m.get('fat', 0)}g"
                diet_rows.append([
                    Paragraph(f"<b>{m.get('meal_type')}</b>", body_style),
                    Paragraph(f"<b>{m.get('food_name')}</b><br/>{m.get('description', '')}", body_style),
                    Paragraph(f"{int(m.get('calories', 0))} kcal", body_style),
                    Paragraph(macros_str, body_style)
                ])
            t3 = Table(diet_rows, colWidths=[100, 240, 70, 120])
            t3.setStyle(TableStyle([
                ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#F3F4F6")),
                ('INNERGRID', (0,0), (-1,-1), 0.5, colors.HexColor("#E5E7EB")),
                ('BOX', (0,0), (-1,-1), 1, colors.HexColor("#D1D5DB")),
                ('PADDING', (0,0), (-1,-1), 5),
                ('VALIGN', (0,0), (-1,-1), 'TOP'),
            ]))
            elements.append(t3)
        else:
            elements.append(Paragraph("Balanced nutrition protocol tailored to your daily caloric and macronutrient targets.", body_style))
        elements.append(Spacer(1, 12))

        # Section 4: Exercise Routine
        elements.append(Paragraph("4. Prescribed Workout Protocol", section_heading))
        if workout_data and "exercises" in workout_data and workout_data["exercises"]:
            workout_rows = [
                [
                    Paragraph("<b>Exercise</b>", bold_body_style),
                    Paragraph("<b>Target Muscle</b>", bold_body_style),
                    Paragraph("<b>Sets × Reps</b>", bold_body_style),
                    Paragraph("<b>Rest Interval</b>", bold_body_style)
                ]
            ]
            for ex in workout_data["exercises"]:
                workout_rows.append([
                    Paragraph(f"<b>{ex.get('name')}</b>", body_style),
                    Paragraph(str(ex.get('muscle_group')), body_style),
                    Paragraph(f"{ex.get('sets')} sets × {ex.get('reps')}", body_style),
                    Paragraph(str(ex.get('rest')), body_style)
                ])
            t4 = Table(workout_rows, colWidths=[180, 120, 130, 100])
            t4.setStyle(TableStyle([
                ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#F3F4F6")),
                ('INNERGRID', (0,0), (-1,-1), 0.5, colors.HexColor("#E5E7EB")),
                ('BOX', (0,0), (-1,-1), 1, colors.HexColor("#D1D5DB")),
                ('PADDING', (0,0), (-1,-1), 5),
            ]))
            elements.append(t4)
        else:
            elements.append(Paragraph("Adaptive strength and conditioning program configured for your available training time.", body_style))
        elements.append(Spacer(1, 12))

        # Section 5: AI Recommendations & Key Habits
        elements.append(Paragraph("5. AI Personal Wellness Guidance", section_heading))
        if ai_recommendations:
            # Convert markdown-style formatting to reportlab XML
            recs_text = ai_recommendations
            # Convert **bold** to <b>bold</b>
            import re
            recs_text = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', recs_text)
            # Convert bullet lines to proper format
            lines = recs_text.split('\n')
            formatted_lines = []
            for line in lines:
                line = line.strip()
                if not line:
                    continue
                # Ensure it starts with a bullet
                if not line.startswith('•') and not line.startswith('-') and not line.startswith('*'):
                    line = '• ' + line
                elif line.startswith('-') or line.startswith('*'):
                    line = '• ' + line[1:].strip()
                formatted_lines.append(line)
            recs = '<br/>'.join(formatted_lines)
        else:
            recs = (
                "• <b>Hydration</b>: Maintain a consistent daily fluid intake of 2.5 to 3.0 liters to support metabolism and recovery.<br/>"
                "• <b>Sleep & Recovery</b>: Target 7 to 8 hours of quality restorative sleep nightly for optimal hormone regulation.<br/>"
                "• <b>Adherence & Progressive Overload</b>: Consistency trumps intensity. Aim for 80%+ adherence to your weekly plan.<br/>"
                "• <b>Mindful Eating</b>: Prioritize whole, minimally processed ingredients and monitor your energy levels across each week."
            )
        elements.append(Paragraph(recs, body_style))
        elements.append(Spacer(1, 15))

        # Section 6: Safety Notice / Medical Disclaimer
        elements.append(HRFlowable(width="100%", thickness=0.5, color=colors.HexColor("#9CA3AF"), spaceAfter=8))
        disclaimer_text = (
            "<b>Important Medical & Safety Disclaimer</b>: FitGenie AI is an informational wellness and lifestyle application. "
            "The calculations, dietary suggestions, and exercise routines in this report are mathematical estimates and general guidelines. "
            "This report does NOT constitute medical diagnosis, advice, or prescription. Always consult a physician or qualified healthcare provider "
            "prior to undertaking any significant dietary changes, caloric restrictions, or new physical exercise regimens."
        )
        elements.append(Paragraph(disclaimer_text, disclaimer_style))

        # Build Document
        doc.build(elements)
        return filename
