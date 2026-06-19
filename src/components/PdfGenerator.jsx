import { jsPDF } from 'jspdf';

/**
 * Generates a clean, Korean minimalist style PDF note sheet from questions
 * @param {Array} questions - Questions list
 * @param {string} disciplineFilter - Filter applied
 * @param {string} layoutOption - Global answer box layout (Option A or Option B)
 */
export function generatePdf(questions, disciplineFilter = 'All', layoutOption = 'Option B') {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  const contentWidth = pageWidth - (margin * 2);
  let y = margin;

  // Utility to handle page breaks
  const checkPageBreak = (neededHeight) => {
    if (y + neededHeight > pageHeight - margin) {
      doc.addPage();
      y = margin;
      drawPageBorder();
    }
  };

  const drawPageBorder = () => {
    doc.setDrawColor(230, 225, 215); // soft warm line
    doc.setLineWidth(0.2);
    // Draw thin elegant border
    doc.rect(margin - 5, margin - 5, pageWidth - (margin - 5)*2, pageHeight - (margin - 5)*2);
  };

  // ----------------------------------------------------
  // COVER PAGE / HEADER
  // ----------------------------------------------------
  drawPageBorder();

  // Document Title
  doc.setFont("helvetica", "bold");
  doc.setFontSize(24);
  doc.setTextColor(51, 48, 44); // dark charcoal
  doc.text("JEONGRI", margin, y);
  y += 10;

  // Subtitle
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(122, 117, 110); // muted clay-grey
  doc.text("Chemical Engineering Study Guide & GATE Revision Notes", margin, y);
  y += 6;

  // Filter Info & Date
  const dateStr = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  doc.setFontSize(9);
  doc.text(`Discipline Scope: ${disciplineFilter} | Compiled Date: ${dateStr}`, margin, y);
  y += 10;

  // Main separator line
  doc.setDrawColor(143, 168, 155); // Sage accent
  doc.setLineWidth(0.8);
  doc.line(margin, y, pageWidth - margin, y);
  y += 12;

  // ----------------------------------------------------
  // TABLE OF CONTENTS PREVIEW
  // ----------------------------------------------------
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(51, 48, 44);
  doc.text("Table of Contents", margin, y);
  y += 8;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(70, 70, 70);

  const tocLimit = Math.min(questions.length, 8);
  for (let i = 0; i < tocLimit; i++) {
    const q = questions[i];
    const topicText = `${i + 1}. [${q.discipline}] ${q.topic}`;
    const dots = '.'.repeat(Math.max(10, 80 - topicText.length));
    doc.text(`${topicText} ${dots} Page ${Math.floor(i / 2) + 1}`, margin, y);
    y += 6;
  }
  if (questions.length > 8) {
    doc.text(`... and ${questions.length - 8} more questions.`, margin, y);
    y += 6;
  }

  y += 10;
  doc.setDrawColor(230, 225, 215);
  doc.setLineWidth(0.3);
  doc.line(margin, y, pageWidth - margin, y);
  y += 12;

  // ----------------------------------------------------
  // QUESTIONS BATCH ITERATOR
  // ----------------------------------------------------
  questions.forEach((q, idx) => {
    // Estimate heights needed
    const topicHeight = 8;
    const metaHeight = 6;
    const separatorHeight = 4;
    
    // Clean text representations
    const cleanQuestion = q.question.replace(/\$\$/g, '').replace(/\$/g, '');
    const cleanSolution = q.solution.replace(/\$\$/g, '').replace(/\$/g, '');
    const cleanAnswer = q.finalAnswer.replace(/\$\$/g, '').replace(/\$/g, '');

    const questionLines = doc.splitTextToSize(`Question: ${cleanQuestion}`, contentWidth);
    const questionHeight = questionLines.length * 5.5;

    const solutionLines = doc.splitTextToSize(cleanSolution, contentWidth);
    const solutionHeight = solutionLines.length * 5;

    const answerLines = doc.splitTextToSize(cleanAnswer, contentWidth - 10);
    const answerHeight = (answerLines.length * 5) + 12; // box padding

    // Total block size (roughly)
    const blockTotalHeight = topicHeight + metaHeight + questionHeight + solutionHeight + answerHeight + 25;

    // Check if we need a page break for the start of this question
    checkPageBreak(30); // minimum starting space

    // If it's a new page, y is reset to margin (20)
    if (y === margin) {
      y += 10;
    }

    // Question Header Block
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(143, 168, 155); // Sage
    doc.text(`Q${idx + 1}. ${q.topic}`, margin, y);
    y += 6;

    // Meta row (Discipline, Difficulty)
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(130, 130, 130);
    doc.text(`Discipline: ${q.discipline}  |  Difficulty: ${q.difficulty}`, margin, y);
    y += 6;

    // Question Statement
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(51, 48, 44);
    questionLines.forEach(line => {
      checkPageBreak(6);
      doc.text(line, margin, y);
      y += 5.5;
    });
    y += 4;

    // Option A: Answer Box at beginning
    if (layoutOption === 'Option A') {
      checkPageBreak(answerHeight + 10);
      drawAnswerBox(doc, answerLines, margin, y, contentWidth, answerHeight, 'Option A');
      y += answerHeight + 6;
    }

    // Solution Body
    checkPageBreak(15);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.setTextColor(122, 117, 110);
    doc.text("Detailed Solution:", margin, y);
    y += 6;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(70, 70, 70);
    
    solutionLines.forEach(line => {
      checkPageBreak(6);
      doc.text(line, margin, y);
      y += 5;
    });
    y += 4;

    // Option B: Answer Box at end
    if (layoutOption === 'Option B') {
      checkPageBreak(answerHeight + 10);
      drawAnswerBox(doc, answerLines, margin, y, contentWidth, answerHeight, 'Option B');
      y += answerHeight + 6;
    }

    // End spacer / line
    checkPageBreak(10);
    doc.setDrawColor(238, 235, 230);
    doc.setLineWidth(0.2);
    doc.line(margin, y, pageWidth - margin, y);
    y += 10;
  });

  // Save the document
  doc.save(`Jeongri_Revision_Notes_${disciplineFilter.replace(/\s+/g, '_')}.pdf`);
}

function drawAnswerBox(doc, lines, margin, y, width, height, option) {
  // Option A (Sage colored card), Option B (Clay/Sand colored card)
  if (option === 'Option A') {
    doc.setFillColor(242, 247, 243); // soft green tint
    doc.setDrawColor(180, 200, 185);
  } else {
    doc.setFillColor(250, 246, 240); // soft sand tint
    doc.setDrawColor(230, 215, 195);
  }
  
  doc.setLineWidth(0.3);
  doc.roundedRect(margin, y, width, height, 2, 2, 'FD');

  let textY = y + 7;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  if (option === 'Option A') {
    doc.setTextColor(100, 130, 110);
    doc.text("FINAL ANSWER PREVIEW", margin + 5, textY);
  } else {
    doc.setTextColor(170, 130, 80);
    doc.text("FINAL ANSWER SUMMARY", margin + 5, textY);
  }
  
  textY += 6;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(51, 48, 44);
  
  lines.forEach(line => {
    doc.text(line, margin + 5, textY);
    textY += 5;
  });
}
