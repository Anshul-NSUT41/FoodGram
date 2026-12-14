const ImageKit = require("imagekit");

const imageKit = new ImageKit({
  publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
  urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT,
});

async function uploadFile(file, fileName) {
  try {
    const result = await imageKit.upload({
      file: file.buffer.toString("base64"),
      fileName: fileName,
    });

    return result;
  } catch (error) {
    console.error("Error uploading file:", error);
    throw error;
  }
}

async function deleteFile(fileId) {
  try {
    return await imageKit.deleteFile(fileId);
  } catch (error) {
    console.error("Error deleting file:", error);
    throw error;
  }
}

module.exports = { uploadFile, deleteFile };
