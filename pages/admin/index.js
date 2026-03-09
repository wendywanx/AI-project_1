Page({
  async handleGenerateExcel() {
    try {
      wx.showLoading({ title: '生成中...', mask: true });
      const { result } = await wx.cloud.callFunction({
        name: 'processTask',
        data: {
          action: 'generateExcel',
          payload: {},
        },
      });

      const fileID = result.fileID;
      const { tempFileURL } = (await wx.cloud.getTempFileURL({ fileList: [fileID] })).fileList[0];
      const downloadRes = await wx.downloadFile({ url: tempFileURL });

      await wx.openDocument({
        filePath: downloadRes.tempFilePath,
        showMenu: true,
      });
    } catch (error) {
      wx.showToast({ title: '生成或预览失败', icon: 'none' });
      console.error(error);
    } finally {
      wx.hideLoading();
    }
  },
});
