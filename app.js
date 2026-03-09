App({
  onLaunch() {
    if (!wx.cloud) {
      console.error('请使用基础库 2.2.3 或以上以支持云能力');
      return;
    }

    wx.cloud.init({
      env: 'your-cloud-env-id',
      traceUser: true,
    });
  },
});
