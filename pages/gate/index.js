const { compressAndUpload } = require('../../utils/image');

const db = wx.cloud.database();

Page({
  data: {
    photoUrl: '',
    photoFileID: '',
    form: {
      name: '',
      idNo: '',
      company: '',
      reason: '',
    },
  },

  async handleTakePhoto() {
    try {
      const { tempFiles } = await wx.chooseMedia({
        count: 1,
        mediaType: ['image'],
        sourceType: ['camera'],
      });
      const originalPath = tempFiles[0].tempFilePath;

      wx.showLoading({ title: '识别中...', mask: true });
      const uploadRes = await compressAndUpload(originalPath, 'gate/original');
      const { result } = await wx.cloud.callFunction({
        name: 'processTask',
        data: {
          action: 'ocrIdentify',
          payload: { fileID: uploadRes.fileID },
        },
      });

      this.setData({
        photoUrl: originalPath,
        photoFileID: uploadRes.fileID,
        form: {
          ...this.data.form,
          ...result.data,
        },
      });
    } catch (error) {
      wx.showToast({ title: '拍照或识别失败', icon: 'none' });
      console.error(error);
    } finally {
      wx.hideLoading();
    }
  },

  handleInput(e) {
    const field = e.currentTarget.dataset.field;
    this.setData({
      [`form.${field}`]: e.detail,
    });
  },

  async handleSubmit() {
    const { form, photoFileID } = this.data;
    if (!form.name || !form.idNo || !photoFileID) {
      wx.showToast({ title: '请先拍照并完善信息', icon: 'none' });
      return;
    }

    try {
      wx.showLoading({ title: '提交中...', mask: true });
      await db.collection('AccessRecords').add({
        data: {
          ...form,
          photoFileID,
          status: 'pending',
          createdAt: db.serverDate(),
          updatedAt: db.serverDate(),
        },
      });
      wx.showToast({ title: '提交成功', icon: 'success' });
      this.setData({
        photoUrl: '',
        photoFileID: '',
        form: { name: '', idNo: '', company: '', reason: '' },
      });
    } catch (error) {
      wx.showToast({ title: '提交失败', icon: 'none' });
      console.error(error);
    } finally {
      wx.hideLoading();
    }
  },
});
