require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const ejs = require('ejs');

const { generatePDF } = require('./utils/pdf');
const { sendEmailWithAttachment } = require('./utils/mailer');
const { uploadToDrive } = require('./utils/drive');

const app = express();
const PORT = process.env.PORT || 3001;

// Enable CORS and JSON body parsing
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve static dashboard files
app.use(express.static(path.join(__dirname, 'public')));

// Serve generated invoices and contracts statically for direct downloading
app.use('/Invoice', express.static(path.join(__dirname, 'Invoice')));
app.use('/contract', express.static(path.join(__dirname, 'contract')));

// Helper to sanitize filenames
function sanitizeFilename(name) {
  return name.replace(/[^a-z0-9]/gi, '_').toLowerCase();
}

/**
 * Route: Generate Invoice
 */
app.post('/api/generate-invoice', async (req, res) => {
  try {
    const data = req.body;
    
    // Validations
    if (!data.invoiceNumber || !data.clientName || !data.clientEmail || !data.lineItems) {
      return res.status(400).json({ error: 'Missing required fields: invoiceNumber, clientName, clientEmail, and lineItems' });
    }

    console.log(`🧾 Processing Invoice generation: ${data.invoiceNumber} for ${data.clientName}`);

    // Define output path locally
    const fileName = `invoice_${sanitizeFilename(data.invoiceNumber)}.pdf`;
    const outputPath = path.join(__dirname, 'Invoice', fileName);

    // 1. Generate PDF
    await generatePDF('invoice', data, outputPath);
    console.log(`✅ Saved invoice locally at: ${outputPath}`);

    // 2. Upload to Google Drive (Client Folder ID)
    const clientFolderId = process.env.DRIVE_CLIENT_FOLDER_ID;
    let driveUpload = null;
    try {
      driveUpload = await uploadToDrive(outputPath, clientFolderId, fileName);
    } catch (driveErr) {
      console.error('⚠️ Google Drive upload failed, continuing execution:', driveErr.message);
    }

    // 3. Email to Client
    let emailStatus = null;
    try {
      const emailSubject = `Invoice ${data.invoiceNumber} from ${data.agencyName || 'Smile Edge'}`;
      const emailBody = `Hi ${data.clientName},\n\nPlease find attached the invoice ${data.invoiceNumber} for your UGC deliverables campaign.\n\nTotal Due: ${data.currencySymbol || '₹'}${parseFloat(data.total).toFixed(2)}\nDue Date: ${data.dueDate}\n\nThank you for choosing us!\n\nBest regards,\n${data.agencyName || 'Smile Edge'}`;
      
      emailStatus = await sendEmailWithAttachment(data.clientEmail, emailSubject, emailBody, outputPath, fileName);
    } catch (mailErr) {
      console.error('⚠️ Nodemailer dispatch failed, continuing execution:', mailErr.message);
    }

    res.json({
      success: true,
      message: 'Invoice processed successfully!',
      localPath: outputPath,
      downloadUrl: `/Invoice/${fileName}`,
      fileName: fileName,
      drive: driveUpload,
      email: emailStatus
    });

  } catch (error) {
    console.error('❌ Failed to process invoice:', error);
    res.status(500).json({ error: 'Internal Server Error', details: error.message });
  }
});

/**
 * Route: Generate Client (Brand) Contract
 */
app.post('/api/generate-client-contract', async (req, res) => {
  try {
    const data = req.body;

    if (!data.clientName || !data.clientEmail || !data.deliverables || !data.totalInvestment) {
      return res.status(400).json({ error: 'Missing required fields: clientName, clientEmail, deliverables, totalInvestment' });
    }

    console.log(`🤝 Processing Client Agreement: ${data.clientName}`);

    const fileName = `client_agreement_${sanitizeFilename(data.clientName)}.pdf`;
    const outputPath = path.join(__dirname, 'contract', fileName);

    // 1. Generate PDF
    await generatePDF('client_contract', data, outputPath);
    console.log(`✅ Saved client contract locally at: ${outputPath}`);

    // 2. Upload to Google Drive
    const clientFolderId = process.env.DRIVE_CLIENT_FOLDER_ID;
    const creatorFolderId = process.env.DRIVE_CREATOR_FOLDER_ID;
    
    let clientDriveUpload = null;
    let creatorDriveUpload = null;

    try {
      console.log('💾 Uploading client contract to Google Drive Client folder...');
      clientDriveUpload = await uploadToDrive(outputPath, clientFolderId, fileName);
      
      console.log('💾 Uploading client contract to Google Drive Creator folder...');
      creatorDriveUpload = await uploadToDrive(outputPath, creatorFolderId, fileName);
    } catch (driveErr) {
      console.error('⚠️ Google Drive uploads failed, continuing execution:', driveErr.message);
    }

    // 3. Email to Client
    let emailStatus = null;
    try {
      const emailSubject = `UGC Services Agreement - ${data.agencyName || 'Smile Edge'}`;
      const emailBody = `Hi ${data.clientName},\n\nPlease review and find attached the UGC Services Agreement regarding our upcoming creative campaign.\n\nPlease find the PDF copy attached to this email. Let us know if you have any questions.\n\nBest regards,\n${data.agencyName || 'Smile Edge'}`;
      
      emailStatus = await sendEmailWithAttachment(data.clientEmail, emailSubject, emailBody, outputPath, fileName);
    } catch (mailErr) {
      console.error('⚠️ Nodemailer dispatch failed, continuing execution:', mailErr.message);
    }

    res.json({
      success: true,
      message: 'Client contract processed successfully!',
      localPath: outputPath,
      downloadUrl: `/contract/${fileName}`,
      fileName: fileName,
      clientDrive: clientDriveUpload,
      creatorDrive: creatorDriveUpload,
      email: emailStatus
    });

  } catch (error) {
    console.error('❌ Failed to process client contract:', error);
    res.status(500).json({ error: 'Internal Server Error', details: error.message });
  }
});

/**
 * Route: Live EJS HTML rendering for Instant Frontend Previews
 */
app.post('/api/preview', async (req, res) => {
  try {
    const { template, data } = req.body;
    
    if (!template || !data) {
      return res.status(400).send('Missing template name or data body');
    }

    // Try to load local logo and inject base64
    const logoPath = path.join(__dirname, 'public', 'logo.png');
    if (fs.existsSync(logoPath)) {
      try {
        const logoBuffer = fs.readFileSync(logoPath);
        data.logoBase64 = `data:image/png;base64,${logoBuffer.toString('base64')}`;
      } catch (logoErr) {
        console.warn('⚠️ Failed to load logo for live preview:', logoErr.message);
      }
    }

    const templatePath = path.join(__dirname, 'templates', `${template}.ejs`);
    if (!fs.existsSync(templatePath)) {
      return res.status(404).send(`Template not found: ${template}`);
    }

    const html = await ejs.renderFile(templatePath, { data });
    res.send(html);
  } catch (error) {
    console.error('❌ Preview render failed:', error);
    res.status(500).send(`Render Error: ${error.message}`);
  }
});

// Start the server
app.listen(PORT, () => {
  console.log(`😊 Smile Edge Automator server running on http://localhost:${PORT}`);
});
