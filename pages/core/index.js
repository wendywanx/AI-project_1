const { compressAndUpload } = require('../../utils/image');

const db = wx.cloud.database();
Page({
  data: {
    records: [],
    showPopup: false,
    currentRecordId: '',
  },

  onShow() {
    this.fetchPendingRecords();
  },

  async fetchPendingRecords() {
    try {
      wx.showLoading({ title: '加载中...', mask: true });
      const { data } = await db.collection('AccessRecords').where({ status: 'pending' }).orderBy('createdAt', 'asc').get();
      this.setData({ records: data });
    } catch (error) {
      wx.showToast({ title: '加载失败', icon: 'none' });
      console.error(error);
    } finally {
      wx.hideLoading();
    }
  },

  openSignPopup(e) {
    this.setData({
      showPopup: true,
      currentRecordId: e.currentTarget.dataset.id,
    });

    const ctx = wx.createCanvasContext('signCanvas', this);
    ctx.setStrokeStyle('#000');
    ctx.setLineWidth(4);
    ctx.setLineCap('round');
    ctx.setLineJoin('round');
    ctx.draw();
    this.canvasCtx = ctx;
    this.lastPoint = null;
  },

  closePopup() {
    this.setData({ showPopup: false, currentRecordId: '' });
  },

  touchStart(e) {
    this.lastPoint = e.touches[0];
  },

  touchMove(e) {
    const point = e.touches[0];
    if (!this.lastPoint || !this.canvasCtx) return;

    this.canvasCtx.moveTo(this.lastPoint.x, this.lastPoint.y);
    this.canvasCtx.lineTo(point.x, point.y);
    this.canvasCtx.stroke();
    this.canvasCtx.draw(true);
    this.lastPoint = point;
  },

  clearCanvas() {
    if (!this.canvasCtx) return;
    this.canvasCtx.clearRect(0, 0, 700, 320);
    this.canvasCtx.draw();
  },

  async confirmVerify() {
    if (!this.data.currentRecordId) return;

    try {
      wx.showLoading({ title: '核销中...', mask: true });

      const tempFile = await new Promise((resolve, reject) => {
        wx.canvasToTempFilePath({
          canvasId: 'signCanvas',
          quality: 1,
          success: resolve,
          fail: reject,
        }, this);
      });

      const uploadRes = await compressAndUpload(tempFile.tempFilePath, 'signatures/sign');
      await db.collection('AccessRecords').doc(this.data.currentRecordId).update({
        data: {
          status: 'verified',
          signatureFileID: uploadRes.fileID,
          verifiedAt: db.serverDate(),
          updatedAt: db.serverDate(),
        },
      });

      wx.showToast({ title: '核销成功', icon: 'success' });
      this.closePopup();
      await this.fetchPendingRecords();
    } catch (error) {
      wx.showToast({ title: '核销失败', icon: 'none' });
      console.error(error);
    } finally {
      wx.hideLoading();
    }
  },
});
