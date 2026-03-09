function compressImage(filePath, quality = 70) {
  return new Promise((resolve, reject) => {
    wx.compressImage({
      src: filePath,
      quality,
      success: resolve,
      fail: reject,
    });
  });
}

function uploadFile(filePath, cloudPathPrefix) {
  const fileExt = filePath.split('.').pop() || 'jpg';
  const cloudPath = `${cloudPathPrefix}-${Date.now()}.${fileExt}`;

  return wx.cloud.uploadFile({
    cloudPath,
    filePath,
  });
}

async function compressAndUpload(originalPath, cloudPathPrefix) {
  const compressed = await compressImage(originalPath);
  return uploadFile(compressed.tempFilePath, cloudPathPrefix);
}

module.exports = {
  compressAndUpload,
};
