import PDFDocument from 'pdfkit';

/**
 * Generates a PDF certificate for course completion.
 * @param {Object} data - The data for the certificate.
 * @param {string} data.studentName - The name of the student.
 * @param {string} data.courseName - The title of the course.
 * @param {string} data.instructorName - The name of the instructor.
 * @param {string} data.completionDate - The date of completion (formatted string).
 * @returns {PDFDocument} - The PDF document stream.
 */
const generateCertificate = (data) => {
    const doc = new PDFDocument({
        layout: 'landscape',
        size: 'A4',
    });

    // Helper to center text
    const centerText = (text, y, fontSize, font = 'Helvetica') => {
        doc.font(font).fontSize(fontSize).text(text, 0, y, { align: 'center' });
    };

    // Border
    doc.rect(20, 20, doc.page.width - 40, doc.page.height - 40).stroke();
    doc.rect(30, 30, doc.page.width - 60, doc.page.height - 60).stroke();

    // Content
    // Header
    centerText('CERTIFICATE OF COMPLETION', 100, 30, 'Helvetica-Bold');

    // Presented to
    centerText('This is to certify that', 160, 15);

    // Student Name
    centerText(data.studentName, 190, 35, 'Helvetica-Bold');

    // For completing
    centerText('has successfully completed the course', 240, 15);

    // Course Name
    centerText(data.courseName, 270, 25, 'Helvetica-Bold');

    // Instructor Info
    doc.fontSize(12).text('Instructor', 100, 400);
    doc.fontSize(15).text(data.instructorName, 100, 420, { width: 200, align: 'left' });
    doc.moveTo(100, 440).lineTo(300, 440).stroke();

    // Date Info
    doc.fontSize(12).text('Date', doc.page.width - 300, 400, { align: 'right' });
    doc.fontSize(15).text(data.completionDate, doc.page.width - 300, 420, { width: 200, align: 'right' });
    doc.moveTo(doc.page.width - 300, 440).lineTo(doc.page.width - 100, 440).stroke();

    // Footer decoration or seal could go here

    return doc;
};

export { generateCertificate };
