const { google } = require('googleapis');
const fs = require('fs');
const path = require('path');

/**
 * Uploads a file to a specific Google Drive folder using a Service Account.
 * @param {string} filePath - Absolute path to the local file to upload
 * @param {string} folderId - Google Drive Folder ID
 * @param {string} customFileName - Custom filename to save as on Drive (optional)
 * @returns {Promise<object>} - Result with fileId and webViewLink
 */
async function uploadToDrive(filePath, folderId, customFileName) {
  const saPath = process.env.GOOGLE_SERVICE_ACCOUNT_PATH || 'service-account.json';
  const saAbsolutePath = path.isAbsolute(saPath) ? saPath : path.join(__dirname, '..', saPath);

  // Check if Service Account JSON is present
  if (!fs.existsSync(saAbsolutePath)) {
    console.warn(`⚠️ Google Service Account JSON not found at ${saAbsolutePath}. Simulating upload.`);
    return {
      success: true,
      fileId: 'simulated-drive-file-' + Math.random().toString(36).substr(2, 9),
      webViewLink: 'https://drive.google.com/file/d/simulated-link/view',
      simulated: true
    };
  }

  // Check if folderId is set and valid
  if (!folderId || folderId.trim() === '' || folderId.startsWith('your_google_drive')) {
    console.warn(`⚠️ Google Drive Folder ID not configured. Simulating upload.`);
    return {
      success: true,
      fileId: 'simulated-drive-file-no-folder',
      webViewLink: 'https://drive.google.com/file/d/simulated-link-no-folder/view',
      simulated: true
    };
  }

  try {
    const auth = new google.auth.GoogleAuth({
      keyFile: saAbsolutePath,
      scopes: ['https://www.googleapis.com/auth/drive.file', 'https://www.googleapis.com/auth/drive']
    });

    const drive = google.drive({ version: 'v3', auth });
    const fileName = customFileName || path.basename(filePath);

    const fileMetadata = {
      name: fileName,
      parents: [folderId]
    };

    const media = {
      mimeType: 'application/pdf',
      body: fs.createReadStream(filePath)
    };

    const response = await drive.files.create({
      requestBody: fileMetadata,
      media: media,
      fields: 'id, webViewLink'
    });

    console.log(`💾 Uploaded successfully to Google Drive. File ID: ${response.data.id}`);
    
    // Set permission so that anyone with the link can view it
    try {
      await drive.permissions.create({
        fileId: response.data.id,
        requestBody: {
          role: 'reader',
          type: 'anyone'
        }
      });
      console.log(`🔓 Set public reader permissions on Drive File ${response.data.id}`);
    } catch (permError) {
      console.warn(`⚠️ Failed to set public permissions:`, permError.message);
    }

    return {
      success: true,
      fileId: response.data.id,
      webViewLink: response.data.webViewLink,
      simulated: false
    };
  } catch (error) {
    console.error(`❌ Google Drive upload failed:`, error);
    throw error;
  }
}

module.exports = { uploadToDrive };
