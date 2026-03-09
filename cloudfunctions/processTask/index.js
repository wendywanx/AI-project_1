const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

function parseTextToForm(text = '') {
  const lines = text.split(/\n|\r/).map((i) => i.trim()).filter(Boolean);
  return {
    name: lines[0] || '',
    idNo: lines.find((l) => /\d{15,18}[0-9Xx]?/.test(l)) || '',
    company: lines[1] || '',
    reason: lines[2] || '',
  };
}

async function ocrIdentify(payload) {
  const { fileID } = payload;
  if (!fileID) {
    throw new Error('ocrIdentify 缺少 fileID');
  }

  let rawText = '';
  try {
    const ocrRes = await cloud.openapi.ocr.printedText({ imgUrl: fileID });
    rawText = (ocrRes.items || []).map((item) => item.text).join('\n');
  } catch (error) {
    rawText = '';
  }

  return {
    data: parseTextToForm(rawText),
    rawText,
  };
}

async function generateExcel() {
  const { data } = await db.collection('AccessRecords').orderBy('createdAt', 'desc').limit(1000).get();

  const headers = ['姓名', '证件号', '公司', '来访事由', '状态', '创建时间', '核销时间'];
  const rows = data.map((item) => [
    item.name || '',
    item.idNo || '',
    item.company || '',
    item.reason || '',
    item.status || '',
    item.createdAt || '',
    item.verifiedAt || '',
  ]);

  const csv = [headers, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n');

  const uploadRes = await cloud.uploadFile({
    cloudPath: `exports/access-records-${Date.now()}.csv`,
    fileContent: Buffer.from(`\uFEFF${csv}`, 'utf8'),
  });

  return {
    fileID: uploadRes.fileID,
    count: data.length,
  };
}

exports.main = async (event) => {
  const { action, payload = {} } = event;
  switch (action) {
    case 'ocrIdentify':
      return ocrIdentify(payload);
    case 'generateExcel':
      return generateExcel();
    default:
      throw new Error(`未知 action: ${action}`);
  }
};
