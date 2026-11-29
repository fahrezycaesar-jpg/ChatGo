
const { onDocumentCreated, onDocumentUpdated } = require('firebase-functions/v2/firestore');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
const { getMessaging } = require('firebase-admin/messaging');

initializeApp();
const db = getFirestore();

async function sendToUser(uid, data) {
  if (!uid) return;
  const userSnap = await db.collection('users').doc(uid).get();
  const token = userSnap.exists ? userSnap.get('fcmToken') : null;
  if (!token) return;

  try {
    await getMessaging().send({
      token,
      data: Object.fromEntries(
        Object.entries(data).map(([k, v]) => [k, String(v ?? '')])
      ),
      webpush: { headers: { Urgency: 'high' } }
    });
  } catch (error) {
    console.error(`FCM send failed for user ${uid}:`, error);
    if ([
      'messaging/registration-token-not-registered',
      'messaging/invalid-registration-token'
    ].includes(error.code)) {
      await db.collection('users').doc(uid)
        .update({ fcmToken: null }).catch(() => {});
    }
  }
}

exports.notifyNewChatMessage = onDocumentCreated(
  'chats/{chatId}/messages/{messageId}',
  async (event) => {
    const message = event.data?.data();
    if (!message || !message.senderId || message.type === 'system') return;

    const chatSnap = await db.collection('chats')
      .doc(event.params.chatId).get();
    if (!chatSnap.exists) return;

    const chat = chatSnap.data();
    const members = (chat.members || [])
      .filter(uid => uid && uid !== message.senderId);

    const preview = message.type === 'image'
      ? '📷 Foto'
      : message.type === 'voice'
        ? '🎤 Pesan suara'
        : (message.text || 'Pesan baru').slice(0, 120);

    const isGroup = chat.type === 'group';
    const title = isGroup
      ? (chat.name || 'Pesan grup baru')
      : (message.senderName || 'Pesan baru');
    const body = isGroup
      ? `${message.senderName || 'Anggota'}: ${preview}`
      : preview;

    await Promise.all(members.map(uid => sendToUser(uid, {
      title,
      body,
      kind: 'message',
      chatId: event.params.chatId
    })));
  }
);

exports.notifyStatusLike = onDocumentUpdated(
  'status/{statusId}',
  async (event) => {
    const before = event.data?.before.data();
    const after = event.data?.after.data();

    if (!before || !after || !after.userId) return;

    const oldLikes = new Set(before.likes || []);
    const newLikes = (after.likes || [])
      .filter(uid => !oldLikes.has(uid) && uid !== after.userId);

    if (!newLikes.length) return;

    await Promise.all(newLikes.map(async likerUid => {
      const likerSnap = await db.collection('users').doc(likerUid).get();
      const likerName = likerSnap.exists
        ? (likerSnap.get('displayName') || 'Seseorang')
        : 'Seseorang';

      return sendToUser(after.userId, {
        title: 'Status kamu disukai',
        body: `${likerName} menyukai status kamu`,
        kind: 'status-like',
        statusId: event.params.statusId
      });
    }));
  }
);

