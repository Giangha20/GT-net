const authPage = document.getElementById("authPage");
const socialPage = document.getElementById("socialPage");

const tabRegister = document.getElementById("tabRegister");
const tabLogin = document.getElementById("tabLogin");

const registerForm = document.getElementById("registerForm");
const loginForm = document.getElementById("loginForm");
const message = document.getElementById("message");

const regPassword = document.getElementById("regPassword");
const loginPassword = document.getElementById("loginPassword");
const toggleRegPass = document.getElementById("toggleRegPass");
const toggleLoginPass = document.getElementById("toggleLoginPass");

const strengthFill = document.getElementById("strengthFill");
const strengthText = document.getElementById("strengthText");

const welcomeText = document.getElementById("welcomeText");
const profileName = document.getElementById("profileName");
const profileUsername = document.getElementById("profileUsername");
const profileBio = document.getElementById("profileBio");
const profileAvatar = document.getElementById("profileAvatar");
const profileAvatarFallback = document.getElementById("profileAvatarFallback");

const friendsList = document.getElementById("friendsList");
const peopleList = document.getElementById("peopleList");
const friendsCount = document.getElementById("friendsCount");
const selfProfileAvatarBtn = document.getElementById("selfProfileAvatarBtn");
const selfProfileNameBtn = document.getElementById("selfProfileNameBtn");

const openSettingsBtn = document.getElementById("openSettingsBtn");
const logoutBtn = document.getElementById("logoutBtn");

const settingsModal = document.getElementById("settingsModal");
const closeSettingsOverlay = document.getElementById("closeSettingsOverlay");
const closeSettingsBtn = document.getElementById("closeSettingsBtn");
const saveSettingsBtn = document.getElementById("saveSettingsBtn");

const editName = document.getElementById("editName");
const editUsername = document.getElementById("editUsername");
const editBio = document.getElementById("editBio");
const editBirthplace = document.getElementById("editBirthplace");
const editBirthYear = document.getElementById("editBirthYear");
const editSchool = document.getElementById("editSchool");
const editAvatarFile = document.getElementById("editAvatarFile");
const avatarPreview = document.getElementById("avatarPreview");

const avatarCropSection = document.getElementById("avatarCropSection");
const avatarCropCanvas = document.getElementById("avatarCropCanvas");
const avatarZoomRange = document.getElementById("avatarZoomRange");
const avatarOffsetXRange = document.getElementById("avatarOffsetXRange");
const avatarOffsetYRange = document.getElementById("avatarOffsetYRange");
const resetAvatarCropBtn = document.getElementById("resetAvatarCropBtn");

const settingsTwoFactor = document.getElementById("settingsTwoFactor");
const settingsEmailAlert = document.getElementById("settingsEmailAlert");
const settingsPrivateProfile = document.getElementById("settingsPrivateProfile");
const clearSessionsBtn = document.getElementById("clearSessionsBtn");
const sessionList = document.getElementById("sessionList");

const openPostModalBtn = document.getElementById("openPostModalBtn");
const postModal = document.getElementById("postModal");
const closePostOverlay = document.getElementById("closePostOverlay");
const closePostBtn = document.getElementById("closePostBtn");
const submitPostBtn = document.getElementById("submitPostBtn");
const postText = document.getElementById("postText");
const mediaFile = document.getElementById("mediaFile");
const mediaUrl = document.getElementById("mediaUrl");
const mediaType = document.getElementById("mediaType");
const previewBox = document.getElementById("previewBox");

const profileViewModal = document.getElementById("profileViewModal");
const closeProfileViewOverlay = document.getElementById("closeProfileViewOverlay");
const closeProfileViewBtn = document.getElementById("closeProfileViewBtn");
const viewProfileAvatar = document.getElementById("viewProfileAvatar");
const viewProfileAvatarFallback = document.getElementById("viewProfileAvatarFallback");
const viewProfileName = document.getElementById("viewProfileName");
const viewProfileUsername = document.getElementById("viewProfileUsername");
const viewProfileBio = document.getElementById("viewProfileBio");
const viewProfileBirthplace = document.getElementById("viewProfileBirthplace");
const viewProfileBirthYear = document.getElementById("viewProfileBirthYear");
const viewProfileSchool = document.getElementById("viewProfileSchool");
const viewProfileFriendsCount = document.getElementById("viewProfileFriendsCount");
const profileFriendActionBtn = document.getElementById("profileFriendActionBtn");
const profileEditSelfBtn = document.getElementById("profileEditSelfBtn");

const postsContainer = document.getElementById("posts");

const DB_NAME = "GTSocialMediaDB";
const DB_VERSION = 1;
const STORE_NAME = "mediaFiles";

let dbPromise = null;
let liveObjectUrls = [];
let selectedProfileEmail = "";

let users = JSON.parse(localStorage.getItem("users")) || [];
let currentUser = JSON.parse(localStorage.getItem("currentUser")) || null;
let posts = JSON.parse(localStorage.getItem("posts")) || [
  {
    id: Date.now(),
    userEmail: "admin@demo.local",
    name: "Admin",
    username: "admin",
    avatar: "",
    bio: "Quản trị viên của GT Social",
    birthplace: "Chưa cập nhật",
    birthYear: "",
    school: "Chưa cập nhật",
    text: "Chào mừng bạn đến với GT Social.",
    mediaId: "",
    mediaSrc: "",
    mediaKind: "",
    createdAt: new Date().toLocaleString("vi-VN"),
    likedBy: [],
    comments: [],
    shares: 0,
    savedBy: [],
    hiddenBy: []
  }
];

let openMenuId = null;
const openCommentIds = new Set();

let avatarCropState = {
  image: null,
  zoom: 1,
  offsetXRatio: 0,
  offsetYRatio: 0,
  dirty: false,
  previewDataUrl: ""
};

function normalizeString(value) {
  return String(value || "").trim().toLowerCase().replace(/^@/, "");
}

function escapeHtml(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function showMessage(text, color = "#93c5fd") {
  message.textContent = text;
  message.style.color = color;
}

function saveData() {
  localStorage.setItem("users", JSON.stringify(users));
  localStorage.setItem("currentUser", JSON.stringify(currentUser));
  localStorage.setItem("posts", JSON.stringify(posts));
}

function calculatePasswordStrength(password) {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[a-z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  return score;
}

function updateStrengthUI(password) {
  const score = calculatePasswordStrength(password);
  const percent = Math.min((score / 6) * 100, 100);
  strengthFill.style.width = percent + "%";

  if (!password) {
    strengthText.textContent = "Độ mạnh: Chưa nhập";
    strengthFill.style.background = "#22c55e";
    return;
  }

  if (score <= 2) {
    strengthText.textContent = "Độ mạnh: Yếu";
    strengthFill.style.background = "#ef4444";
  } else if (score <= 4) {
    strengthText.textContent = "Độ mạnh: Trung bình";
    strengthFill.style.background = "#f59e0b";
  } else {
    strengthText.textContent = "Độ mạnh: Mạnh";
    strengthFill.style.background = "#22c55e";
  }
}

function normalizeUser(user) {
  if (!user.name) user.name = "Người dùng";
  if (!user.username) user.username = "user";
  if (!user.bio) user.bio = "";
  if (!user.birthplace) user.birthplace = "";
  if (!user.birthYear) user.birthYear = "";
  if (!user.school) user.school = "";
  if (!user.avatar) user.avatar = "";
  if (!Array.isArray(user.friends)) user.friends = [];
  if (!user.security) {
    user.security = {
      twoFactor: true,
      emailAlert: true,
      privateProfile: false
    };
  }
}

function normalizeComment(comment) {
  if (typeof comment === "string") {
    return {
      user: "Người dùng",
      text: comment,
      createdAt: new Date().toLocaleString("vi-VN")
    };
  }

  return {
    user: comment?.user || "Người dùng",
    text: comment?.text || "",
    createdAt: comment?.createdAt || new Date().toLocaleString("vi-VN")
  };
}

function normalizePost(post) {
  if (!post.id) post.id = Date.now() + Math.floor(Math.random() * 100000);
  if (!post.name && post.author) post.name = post.author;
  if (!post.username && post.handle) post.username = String(post.handle).replace(/^@/, "");
  if (!post.name) post.name = "Người dùng";
  if (!post.username) post.username = "user";
  if (!post.text && post.content) post.text = post.content;
  if (!post.text) post.text = "";
  if (!post.mediaId) post.mediaId = "";
  if (!post.mediaSrc) post.mediaSrc = "";
  if (!post.mediaKind) post.mediaKind = "";
  if (!post.createdAt) post.createdAt = new Date().toLocaleString("vi-VN");
  if (!Array.isArray(post.likedBy)) post.likedBy = [];
  if (!Array.isArray(post.comments)) post.comments = [];
  if (!Array.isArray(post.savedBy)) post.savedBy = [];
  if (!Array.isArray(post.hiddenBy)) post.hiddenBy = [];
  if (typeof post.shares !== "number") post.shares = 0;
  if (!("userEmail" in post)) post.userEmail = "";
  if (!("avatar" in post)) post.avatar = "";
  if (!("bio" in post)) post.bio = "";
  if (!("birthplace" in post)) post.birthplace = "";
  if (!("birthYear" in post)) post.birthYear = "";
  if (!("school" in post)) post.school = "";
  post.comments = post.comments.map(normalizeComment);
}

function normalizeAllData() {
  users.forEach(normalizeUser);
  posts.forEach(normalizePost);
  if (currentUser) normalizeUser(currentUser);
}

function getUserByEmail(email) {
  return users.find((user) => normalizeString(user.email) === normalizeString(email));
}

function syncCurrentUserFromUsers() {
  if (!currentUser) return;
  const found = getUserByEmail(currentUser.email);
  if (found) currentUser = { ...found };
}

function createOrUpdateCurrentUser() {
  const index = users.findIndex((user) => normalizeString(user.email) === normalizeString(currentUser.email));
  if (index === -1) users.push({ ...currentUser });
  else users[index] = { ...currentUser };
}

function migrateLegacyPostsForCurrentUser() {
  if (!currentUser) return;
  let changed = false;

  posts.forEach((post) => {
    normalizePost(post);

    const postEmail = normalizeString(post.userEmail);
    const postUsername = normalizeString(post.username);
    const postName = normalizeString(post.name);

    if (
      !postEmail &&
      (
        postUsername === normalizeString(currentUser.username) ||
        postName === normalizeString(currentUser.name)
      )
    ) {
      post.userEmail = currentUser.email;
      changed = true;
    }
  });

  if (changed) saveData();
}

function showRegisterForm() {
  registerForm.classList.remove("hidden");
  loginForm.classList.add("hidden");
  tabRegister.classList.add("active");
  tabLogin.classList.remove("active");
  showMessage("");
}

function showLoginForm() {
  loginForm.classList.remove("hidden");
  registerForm.classList.add("hidden");
  tabLogin.classList.add("active");
  tabRegister.classList.remove("active");
  showMessage("");
}

function registerObjectUrl(url) {
  liveObjectUrls.push(url);
  return url;
}

function revokeObjectUrls() {
  liveObjectUrls.forEach((url) => URL.revokeObjectURL(url));
  liveObjectUrls = [];
}

function openDB() {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

  return dbPromise;
}

async function saveBlobToDB(blob) {
  const db = await openDB();
  const id = "media_" + Date.now() + "_" + Math.random().toString(16).slice(2);

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    store.put({ id, blob });

    tx.oncomplete = () => resolve(id);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

async function getBlobFromDB(id) {
  if (!id) return null;
  const db = await openDB();

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const store = tx.objectStore(STORE_NAME);
    const request = store.get(id);

    request.onsuccess = () => resolve(request.result?.blob || null);
    request.onerror = () => reject(request.error);
  });
}

async function deleteBlobFromDB(id) {
  if (!id) return;
  const db = await openDB();

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    store.delete(id);

    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

function fileToDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Không đọc được file"));
    reader.readAsDataURL(file);
  });
}

function renderAvatar(imgEl, fallbackEl, avatarUrl, name) {
  if (avatarUrl && avatarUrl.trim()) {
    imgEl.src = avatarUrl;
    imgEl.classList.remove("hidden");
    fallbackEl.classList.add("hidden");
  } else {
    imgEl.classList.add("hidden");
    fallbackEl.classList.remove("hidden");
    fallbackEl.textContent = (name || "U").charAt(0).toUpperCase();
  }
}

function renderUserInfo() {
  if (!currentUser) return;

  welcomeText.textContent = "Xin chào, " + currentUser.name;
  profileName.textContent = currentUser.name;
  profileUsername.textContent = "@" + currentUser.username;
  profileBio.textContent = currentUser.bio || "Chưa có tiểu sử";

  renderAvatar(profileAvatar, profileAvatarFallback, currentUser.avatar || "", currentUser.name);
}

function renderUserList(container, data, mode) {
  if (!data.length) {
    container.innerHTML = `<p class="empty-state">${mode === "friends" ? "Chưa có bạn bè nào." : "Chưa có gợi ý phù hợp."}</p>`;
    return;
  }

  container.innerHTML = data
    .map((user) => {
      const isFriend = currentUser?.friends?.includes(user.email);
      const avatarHtml = user.avatar
        ? `<img class="user-item-avatar" src="${user.avatar}" alt="avatar">`
        : `<div class="user-item-avatar-fallback">${escapeHtml((user.name || "U").charAt(0).toUpperCase())}</div>`;

      return `
        <div class="user-item">
          <button class="avatar-btn profile-trigger user-item-avatar-wrap" type="button" data-email="${escapeHtml(user.email)}">
            ${avatarHtml}
          </button>

          <div class="user-item-main">
            <button class="user-item-name-btn profile-trigger" type="button" data-email="${escapeHtml(user.email)}">
              ${escapeHtml(user.name)}
            </button>
            <div class="user-item-username">@${escapeHtml(user.username)}</div>
          </div>

          ${
            mode === "friends"
              ? `<button class="friend-btn remove" type="button" data-action="toggle-friend" data-email="${escapeHtml(user.email)}">Bạn bè</button>`
              : `<button class="friend-btn ${isFriend ? "remove" : "add"}" type="button" data-action="toggle-friend" data-email="${escapeHtml(user.email)}">
                   ${isFriend ? "Bạn bè" : "Thêm bạn"}
                 </button>`
          }
        </div>
      `;
    })
    .join("");
}

function renderFriendsAndPeople() {
  if (!currentUser) return;

  const friendUsers = users.filter(
    (user) =>
      normalizeString(user.email) !== normalizeString(currentUser.email) &&
      currentUser.friends.includes(user.email)
  );

  const peopleUsers = users.filter(
    (user) =>
      normalizeString(user.email) !== normalizeString(currentUser.email) &&
      !currentUser.friends.includes(user.email)
  );

  friendsCount.textContent = String(friendUsers.length);
  renderUserList(friendsList, friendUsers, "friends");
  renderUserList(peopleList, peopleUsers.slice(0, 8), "people");
}

function getVisiblePosts() {
  return [...posts]
    .filter((post) => {
      if (!currentUser) return true;
      return !post.hiddenBy.includes(currentUser.email);
    })
    .sort((a, b) => b.id - a.id);
}

function createDirectMediaHtml(post) {
  if (!post.mediaSrc) return "";

  if (post.mediaKind === "image") {
    return `<div class="post-media"><img src="${post.mediaSrc}" alt="Ảnh bài viết"></div>`;
  }

  if (post.mediaKind === "video") {
    return `<div class="post-video-frame"><video controls playsinline src="${post.mediaSrc}"></video></div>`;
  }

  return "";
}

async function hydratePostDynamicMedia(post) {
  if (!post.mediaId) return;

  const holder = document.getElementById(`post-media-holder-${post.id}`);
  if (!holder) return;

  const blob = await getBlobFromDB(post.mediaId);
  if (!blob) return;

  const url = registerObjectUrl(URL.createObjectURL(blob));

  if (post.mediaKind === "image") {
    holder.innerHTML = `<div class="post-media"><img src="${url}" alt="Ảnh bài viết"></div>`;
  } else if (post.mediaKind === "video") {
    holder.innerHTML = `<div class="post-video-frame"><video controls playsinline src="${url}"></video></div>`;
  }
}

async function renderPosts() {
  const visiblePosts = getVisiblePosts();
  postsContainer.innerHTML = "";
  revokeObjectUrls();

  for (const post of visiblePosts) {
    const liked = currentUser ? post.likedBy.includes(currentUser.email) : false;
    const saved = currentUser ? post.savedBy.includes(currentUser.email) : false;
    const menuOpen = openMenuId === post.id;
    const commentsOpen = openCommentIds.has(post.id);
    const isOwner = currentUser ? normalizeString(post.userEmail) === normalizeString(currentUser.email) : false;

    const avatarHtml = post.avatar
      ? `<img class="post-avatar-img" src="${post.avatar}" alt="avatar">`
      : `<div class="post-avatar">${escapeHtml((post.name || "U").charAt(0).toUpperCase())}</div>`;

    const commentsHtml = post.comments.length
      ? post.comments
          .map(
            (comment) => `
              <div class="comment-item">
                <div class="comment-user">${escapeHtml(comment.user)}</div>
                <div class="comment-text">${escapeHtml(comment.text)}</div>
                <div class="comment-time">${escapeHtml(comment.createdAt)}</div>
              </div>
            `
          )
          .join("")
      : `<p class="comment-time">Chưa có bình luận nào.</p>`;

    const mediaHtml = post.mediaId
      ? `<div id="post-media-holder-${post.id}"></div>`
      : createDirectMediaHtml(post);

    const postEl = document.createElement("div");
    postEl.className = "post";

    postEl.innerHTML = `
      <div class="post-header">
        <button class="post-avatar-btn profile-trigger" type="button" data-email="${escapeHtml(post.userEmail)}">
          ${avatarHtml}
        </button>

        <div class="post-main">
          <div class="post-top">
            <div>
              <button class="post-name-btn profile-trigger" type="button" data-email="${escapeHtml(post.userEmail)}">
                ${escapeHtml(post.name)}
              </button>
              <div class="post-meta">@${escapeHtml(post.username)} • ${escapeHtml(post.createdAt)}</div>
            </div>

            <div class="menu-wrap">
              <button type="button" class="menu-btn" data-action="toggle-menu" data-id="${post.id}">⋯</button>
              <div class="menu-box ${menuOpen ? "" : "hidden"}">
                <button type="button" class="menu-item" data-action="save-post" data-id="${post.id}">
                  ${saved ? "Bỏ lưu bài viết" : "Lưu bài viết"}
                </button>
                <button type="button" class="menu-item" data-action="hide-post" data-id="${post.id}">
                  Ẩn bài viết
                </button>
                ${
                  isOwner
                    ? `<button type="button" class="menu-item delete-item" data-action="delete-post" data-id="${post.id}">
                        Xóa bài viết
                      </button>`
                    : ""
                }
              </div>
            </div>
          </div>

          <div class="post-text">${escapeHtml(post.text)}</div>
          ${saved ? `<div class="saved-badge">📌 Đã lưu bài viết</div>` : ""}
          ${mediaHtml}

          <div class="post-actions">
            <button type="button" class="action-btn ${liked ? "active" : ""}" data-action="like-post" data-id="${post.id}">
              ❤️ Thích (${post.likedBy.length})
            </button>
            <button type="button" class="action-btn" data-action="toggle-comments" data-id="${post.id}">
              💬 Bình luận (${post.comments.length})
            </button>
            <button type="button" class="action-btn" data-action="share-post" data-id="${post.id}">
              🔁 Chia sẻ (${post.shares})
            </button>
          </div>

          <div class="comment-box ${commentsOpen ? "" : "hidden"}" id="comment-box-${post.id}">
            <div class="comment-input-row">
              <input type="text" id="comment-input-${post.id}" placeholder="Viết bình luận...">
              <button type="button" class="comment-btn" data-action="send-comment" data-id="${post.id}">
                Gửi
              </button>
            </div>
            <div class="comments-list">${commentsHtml}</div>
          </div>
        </div>
      </div>
    `;

    postsContainer.appendChild(postEl);
    hydratePostDynamicMedia(post).catch(console.error);
  }
}

async function renderApp() {
  normalizeAllData();
  syncCurrentUserFromUsers();

  if (currentUser) {
    migrateLegacyPostsForCurrentUser();
    authPage.classList.add("hidden");
    socialPage.classList.remove("hidden");
    renderUserInfo();
    renderFriendsAndPeople();
    await renderPosts();
  } else {
    authPage.classList.remove("hidden");
    socialPage.classList.add("hidden");
    closeSettingsModal();
    closePostModal();
    closeProfileViewModal();
  }
}

function buildPreviewVideoHtml(src) {
  return `
    <div class="preview-video-frame">
      <video controls playsinline src="${src}"></video>
    </div>
  `;
}

function previewSelectedMedia() {
  const file = mediaFile.files[0];
  const url = mediaUrl.value.trim();

  if (file) {
    const objectUrl = URL.createObjectURL(file);
    previewBox.classList.remove("hidden");

    if (file.type.startsWith("image/")) {
      previewBox.innerHTML = `<p>Xem trước ảnh gốc từ thiết bị:</p><img src="${objectUrl}" alt="preview">`;
    } else if (file.type.startsWith("video/")) {
      previewBox.innerHTML = `<p>Xem trước video:</p>${buildPreviewVideoHtml(objectUrl)}`;
    } else {
      previewBox.classList.add("hidden");
      previewBox.innerHTML = "";
    }
    return;
  }

  if (url) {
    previewBox.classList.remove("hidden");
    if (mediaType.value === "image") {
      previewBox.innerHTML = `<p>Xem trước ảnh từ link:</p><img src="${url}" alt="preview">`;
    } else {
      previewBox.innerHTML = `<p>Xem trước video từ link:</p>${buildPreviewVideoHtml(url)}`;
    }
    return;
  }

  previewBox.classList.add("hidden");
  previewBox.innerHTML = "";
}

function resetPostForm() {
  postText.value = "";
  mediaFile.value = "";
  mediaUrl.value = "";
  mediaType.value = "image";
  previewBox.classList.add("hidden");
  previewBox.innerHTML = "";
}

function resetAvatarCropUi() {
  avatarZoomRange.value = "100";
  avatarOffsetXRange.value = "0";
  avatarOffsetYRange.value = "0";

  avatarCropState.zoom = 1;
  avatarCropState.offsetXRatio = 0;
  avatarCropState.offsetYRatio = 0;
  avatarCropState.dirty = true;

  renderAvatarCropPreview();
}

function renderAvatarCropPreview() {
  if (!avatarCropState.image) return;

  const canvas = avatarCropCanvas;
  const ctx = canvas.getContext("2d");
  const img = avatarCropState.image;
  const size = canvas.width;

  const zoom = Number(avatarZoomRange.value) / 100;
  const offsetXRatio = Number(avatarOffsetXRange.value) / 100;
  const offsetYRatio = Number(avatarOffsetYRange.value) / 100;

  avatarCropState.zoom = zoom;
  avatarCropState.offsetXRatio = offsetXRatio;
  avatarCropState.offsetYRatio = offsetYRatio;

  const baseScale = Math.max(size / img.naturalWidth, size / img.naturalHeight);
  const drawWidth = img.naturalWidth * baseScale * zoom;
  const drawHeight = img.naturalHeight * baseScale * zoom;

  const maxShiftX = Math.max((drawWidth - size) / 2, 0);
  const maxShiftY = Math.max((drawHeight - size) / 2, 0);

  const x = (size - drawWidth) / 2 + offsetXRatio * maxShiftX;
  const y = (size - drawHeight) / 2 + offsetYRatio * maxShiftY;

  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = "#020617";
  ctx.fillRect(0, 0, size, size);
  ctx.drawImage(img, x, y, drawWidth, drawHeight);

  avatarCropState.previewDataUrl = canvas.toDataURL("image/jpeg", 0.95);
  avatarPreview.src = avatarCropState.previewDataUrl;
  avatarPreview.classList.remove("hidden");
}

function loadAvatarFileForCropping(file) {
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    alert("Vui lòng chọn file ảnh.");
    editAvatarFile.value = "";
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      avatarCropState.image = img;
      avatarCropState.dirty = true;
      avatarCropSection.classList.remove("hidden");
      resetAvatarCropUi();
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}

function openSettingsModal() {
  if (!currentUser) return;

  editName.value = currentUser.name || "";
  editUsername.value = currentUser.username || "";
  editBio.value = currentUser.bio || "";
  editBirthplace.value = currentUser.birthplace || "";
  editBirthYear.value = currentUser.birthYear || "";
  editSchool.value = currentUser.school || "";

  settingsTwoFactor.checked = !!currentUser.security?.twoFactor;
  settingsEmailAlert.checked = !!currentUser.security?.emailAlert;
  settingsPrivateProfile.checked = !!currentUser.security?.privateProfile;

  avatarCropSection.classList.add("hidden");
  editAvatarFile.value = "";
  avatarCropState = {
    image: null,
    zoom: 1,
    offsetXRatio: 0,
    offsetYRatio: 0,
    dirty: false,
    previewDataUrl: ""
  };

  if (currentUser.avatar) {
    avatarPreview.src = currentUser.avatar;
    avatarPreview.classList.remove("hidden");
  } else {
    avatarPreview.src = "";
    avatarPreview.classList.add("hidden");
  }

  settingsModal.classList.remove("hidden");
}

function closeSettingsModal() {
  settingsModal.classList.add("hidden");
}

async function saveSettings() {
  if (!currentUser) return;

  const newName = editName.value.trim();
  const newUsername = editUsername.value.trim().replace(/\s+/g, "").toLowerCase();
  const newBio = editBio.value.trim();
  const newBirthplace = editBirthplace.value.trim();
  const newBirthYear = editBirthYear.value.trim();
  const newSchool = editSchool.value.trim();

  if (!newName || !newUsername) {
    alert("Họ tên và tên người dùng không được để trống.");
    return;
  }

  currentUser.name = newName;
  currentUser.username = newUsername;
  currentUser.bio = newBio;
  currentUser.birthplace = newBirthplace;
  currentUser.birthYear = newBirthYear;
  currentUser.school = newSchool;
  currentUser.security = {
    twoFactor: settingsTwoFactor.checked,
    emailAlert: settingsEmailAlert.checked,
    privateProfile: settingsPrivateProfile.checked
  };

  if (avatarCropState.image && avatarCropState.previewDataUrl) {
    currentUser.avatar = avatarCropState.previewDataUrl;
  }

  createOrUpdateCurrentUser();

  posts = posts.map((post) => {
    if (normalizeString(post.userEmail) === normalizeString(currentUser.email)) {
      return {
        ...post,
        name: currentUser.name,
        username: currentUser.username,
        avatar: currentUser.avatar || "",
        bio: currentUser.bio || "",
        birthplace: currentUser.birthplace || "",
        birthYear: currentUser.birthYear || "",
        school: currentUser.school || ""
      };
    }
    return post;
  });

  saveData();
  closeSettingsModal();
  await renderApp();
}

function openPostModal() {
  if (!currentUser) {
    alert("Bạn cần đăng nhập.");
    return;
  }
  postModal.classList.remove("hidden");
}

function closePostModal() {
  postModal.classList.add("hidden");
}

async function createPost() {
  if (!currentUser) return;

  const text = postText.value.trim();
  const file = mediaFile.files[0];
  const url = mediaUrl.value.trim();

  if (!text && !file && !url) {
    alert("Vui lòng nhập nội dung hoặc chọn ảnh/video.");
    return;
  }

  let mediaId = "";
  let mediaSrc = "";
  let mediaKind = "";

  if (file) {
    if (file.type.startsWith("image/")) mediaKind = "image";
    else if (file.type.startsWith("video/")) mediaKind = "video";
    else {
      alert("Chỉ hỗ trợ ảnh hoặc video.");
      return;
    }

    try {
      mediaId = await saveBlobToDB(file);
    } catch (error) {
      alert("Không lưu được file media. Trình duyệt có thể đã hết quota bộ nhớ.");
      return;
    }
  } else if (url) {
    mediaSrc = url;
    mediaKind = mediaType.value;
  }

  const newPost = {
    id: Date.now(),
    userEmail: currentUser.email,
    name: currentUser.name,
    username: currentUser.username,
    avatar: currentUser.avatar || "",
    bio: currentUser.bio || "",
    birthplace: currentUser.birthplace || "",
    birthYear: currentUser.birthYear || "",
    school: currentUser.school || "",
    text,
    mediaId,
    mediaSrc,
    mediaKind,
    createdAt: new Date().toLocaleString("vi-VN"),
    likedBy: [],
    comments: [],
    shares: 0,
    savedBy: [],
    hiddenBy: []
  };

  posts.push(newPost);
  saveData();

  openMenuId = null;
  await renderPosts();
  resetPostForm();
  closePostModal();
}

function toggleLike(postId) {
  if (!currentUser) return;

  const post = posts.find((item) => Number(item.id) === Number(postId));
  if (!post) return;

  const index = post.likedBy.indexOf(currentUser.email);
  if (index === -1) post.likedBy.push(currentUser.email);
  else post.likedBy.splice(index, 1);

  saveData();
  renderPosts();
}

function toggleComments(postId) {
  if (openCommentIds.has(postId)) openCommentIds.delete(postId);
  else openCommentIds.add(postId);

  renderPosts();
}

function addComment(postId) {
  if (!currentUser) return;

  const input = document.getElementById(`comment-input-${postId}`);
  if (!input) return;

  const text = input.value.trim();
  if (!text) {
    alert("Vui lòng nhập bình luận.");
    return;
  }

  const post = posts.find((item) => Number(item.id) === Number(postId));
  if (!post) return;

  post.comments.push({
    user: currentUser.name,
    text,
    createdAt: new Date().toLocaleString("vi-VN")
  });

  openCommentIds.add(postId);
  saveData();
  renderPosts();
}

async function sharePost(postId) {
  const post = posts.find((item) => Number(item.id) === Number(postId));
  if (!post) return;

  post.shares += 1;
  saveData();
  renderPosts();

  const shareText = `${post.name} (@${post.username}): ${post.text || ""}`;

  try {
    if (navigator.share) {
      await navigator.share({
        title: "GT Social",
        text: shareText
      });
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(shareText);
      alert("Đã sao chép nội dung bài viết để chia sẻ.");
    } else {
      alert("Đã ghi nhận lượt chia sẻ.");
    }
  } catch (error) {
    console.log(error);
  }
}

function toggleMenu(postId) {
  openMenuId = openMenuId === postId ? null : postId;
  renderPosts();
}

function toggleSavePost(postId) {
  if (!currentUser) return;

  const post = posts.find((item) => Number(item.id) === Number(postId));
  if (!post) return;

  const index = post.savedBy.indexOf(currentUser.email);
  if (index === -1) post.savedBy.push(currentUser.email);
  else post.savedBy.splice(index, 1);

  openMenuId = null;
  saveData();
  renderPosts();
}

function hidePost(postId) {
  if (!currentUser) return;

  const post = posts.find((item) => Number(item.id) === Number(postId));
  if (!post) return;

  if (!post.hiddenBy.includes(currentUser.email)) {
    post.hiddenBy.push(currentUser.email);
  }

  openMenuId = null;
  saveData();
  renderPosts();
}

async function deletePost(postId) {
  if (!currentUser) return;

  const post = posts.find((item) => Number(item.id) === Number(postId));
  if (!post) return;

  if (normalizeString(post.userEmail) !== normalizeString(currentUser.email)) {
    alert("Bạn chỉ có thể xóa bài viết của chính mình.");
    return;
  }

  const confirmed = confirm("Bạn có chắc muốn xóa bài viết này không?");
  if (!confirmed) return;

  if (post.mediaId) {
    deleteBlobFromDB(post.mediaId).catch(console.error);
  }

  posts = posts.filter((item) => Number(item.id) !== Number(postId));
  openCommentIds.delete(postId);
  openMenuId = null;
  saveData();
  await renderPosts();
}

function toggleFriend(targetEmail) {
  if (!currentUser) return;
  if (normalizeString(targetEmail) === normalizeString(currentUser.email)) return;

  const meIndex = users.findIndex((user) => normalizeString(user.email) === normalizeString(currentUser.email));
  const targetIndex = users.findIndex((user) => normalizeString(user.email) === normalizeString(targetEmail));

  if (meIndex === -1 || targetIndex === -1) return;

  const me = users[meIndex];
  const target = users[targetIndex];

  normalizeUser(me);
  normalizeUser(target);

  const isFriend = me.friends.includes(target.email);

  if (isFriend) {
    me.friends = me.friends.filter((email) => normalizeString(email) !== normalizeString(target.email));
    target.friends = target.friends.filter((email) => normalizeString(email) !== normalizeString(me.email));
  } else {
    me.friends.push(target.email);
    target.friends.push(me.email);
  }

  currentUser = { ...me };
  users[meIndex] = { ...me };
  users[targetIndex] = { ...target };
  saveData();
  renderFriendsAndPeople();
  renderProfileViewModal();
}

function openProfileViewByEmail(email) {
  selectedProfileEmail = email;
  renderProfileViewModal();
  profileViewModal.classList.remove("hidden");
}

function closeProfileViewModal() {
  profileViewModal.classList.add("hidden");
  selectedProfileEmail = "";
}

function renderProfileViewModal() {
  if (!selectedProfileEmail) return;
  const user = getUserByEmail(selectedProfileEmail);
  if (!user) return;

  renderAvatar(viewProfileAvatar, viewProfileAvatarFallback, user.avatar || "", user.name);
  viewProfileName.textContent = user.name;
  viewProfileUsername.textContent = "@" + user.username;
  viewProfileBio.textContent = user.bio || "Chưa có tiểu sử";
  viewProfileBirthplace.textContent = user.birthplace || "Chưa cập nhật";
  viewProfileBirthYear.textContent = user.birthYear || "Chưa cập nhật";
  viewProfileSchool.textContent = user.school || "Chưa cập nhật";
  viewProfileFriendsCount.textContent = String(user.friends?.length || 0);

  const isSelf = currentUser && normalizeString(user.email) === normalizeString(currentUser.email);
  const isFriend = currentUser?.friends?.includes(user.email);

  profileFriendActionBtn.classList.toggle("hidden", !!isSelf);
  profileEditSelfBtn.classList.toggle("hidden", !isSelf);

  if (!isSelf) {
    profileFriendActionBtn.textContent = isFriend ? "Bạn bè" : "Thêm bạn bè";
    profileFriendActionBtn.className = isFriend ? "secondary" : "primary";
    profileFriendActionBtn.dataset.email = user.email;
  } else {
    profileFriendActionBtn.dataset.email = "";
  }
}

function handleUserListClick(event) {
  const profileTrigger = event.target.closest(".profile-trigger");
  if (profileTrigger) {
    const email = profileTrigger.dataset.email;
    if (email === "__self__" && currentUser) {
      openProfileViewByEmail(currentUser.email);
    } else if (email) {
      openProfileViewByEmail(email);
    }
    return;
  }

  const friendBtn = event.target.closest("[data-action='toggle-friend']");
  if (friendBtn) {
    toggleFriend(friendBtn.dataset.email);
  }
}

function handlePostActions(event) {
  const actionEl = event.target.closest("[data-action]");
  if (!actionEl) return;

  const action = actionEl.dataset.action;
  const postId = Number(actionEl.dataset.id);

  event.preventDefault();
  event.stopPropagation();

  if (action === "toggle-menu") return void toggleMenu(postId);
  if (action === "save-post") return void toggleSavePost(postId);
  if (action === "hide-post") return void hidePost(postId);
  if (action === "delete-post") return void deletePost(postId);
  if (action === "like-post") return void toggleLike(postId);
  if (action === "toggle-comments") return void toggleComments(postId);
  if (action === "send-comment") return void addComment(postId);
  if (action === "share-post") return void sharePost(postId);
}

registerForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = document.getElementById("regName").value.trim();
  const username = document.getElementById("regUsername").value.trim().replace(/\s+/g, "").toLowerCase();
  const email = document.getElementById("regEmail").value.trim();
  const password = regPassword.value.trim();
  const bio = document.getElementById("regBio").value.trim();

  if (!name || !username || !email || !password) {
    showMessage("Vui lòng nhập đầy đủ thông tin.", "#fca5a5");
    return;
  }

  if (calculatePasswordStrength(password) < 4) {
    showMessage("Mật khẩu chưa đủ mạnh.", "#fca5a5");
    return;
  }

  const exists = users.find((user) => normalizeString(user.email) === normalizeString(email));
  if (exists) {
    showMessage("Email đã tồn tại.", "#fca5a5");
    return;
  }

  currentUser = {
    name,
    username,
    email,
    password,
    bio,
    birthplace: "",
    birthYear: "",
    school: "",
    avatar: "",
    friends: [],
    security: {
      twoFactor: true,
      emailAlert: true,
      privateProfile: false
    }
  };

  users.push({ ...currentUser });
  saveData();

  registerForm.reset();
  updateStrengthUI("");
  renderApp();
});

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const email = document.getElementById("loginEmail").value.trim();
  const password = loginPassword.value.trim();

  const found = users.find(
    (user) =>
      normalizeString(user.email) === normalizeString(email) &&
      String(user.password) === String(password)
  );

  if (!found) {
    showMessage("Sai email hoặc mật khẩu.", "#fca5a5");
    return;
  }

  currentUser = { ...found };
  saveData();
  loginForm.reset();
  renderApp();
});

tabRegister.addEventListener("click", showRegisterForm);
tabLogin.addEventListener("click", showLoginForm);

toggleRegPass.addEventListener("click", () => {
  regPassword.type = regPassword.type === "password" ? "text" : "password";
  toggleRegPass.textContent = regPassword.type === "password" ? "Hiện" : "Ẩn";
});

toggleLoginPass.addEventListener("click", () => {
  loginPassword.type = loginPassword.type === "password" ? "text" : "password";
  toggleLoginPass.textContent = loginPassword.type === "password" ? "Hiện" : "Ẩn";
});

regPassword.addEventListener("input", () => updateStrengthUI(regPassword.value));

openSettingsBtn.addEventListener("click", openSettingsModal);
closeSettingsBtn.addEventListener("click", closeSettingsModal);
closeSettingsOverlay.addEventListener("click", closeSettingsModal);
saveSettingsBtn.addEventListener("click", saveSettings);

clearSessionsBtn.addEventListener("click", () => {
  sessionList.innerHTML = "<li>Chrome trên Windows - Hiện tại</li>";
  alert("Đã đăng xuất khỏi các thiết bị khác.");
});

editAvatarFile.addEventListener("change", () => {
  const file = editAvatarFile.files[0];
  if (file) loadAvatarFileForCropping(file);
});

avatarZoomRange.addEventListener("input", renderAvatarCropPreview);
avatarOffsetXRange.addEventListener("input", renderAvatarCropPreview);
avatarOffsetYRange.addEventListener("input", renderAvatarCropPreview);
resetAvatarCropBtn.addEventListener("click", resetAvatarCropUi);

openPostModalBtn.addEventListener("click", openPostModal);
closePostBtn.addEventListener("click", closePostModal);
closePostOverlay.addEventListener("click", closePostModal);
submitPostBtn.addEventListener("click", createPost);
mediaFile.addEventListener("change", previewSelectedMedia);
mediaUrl.addEventListener("input", previewSelectedMedia);
mediaType.addEventListener("change", previewSelectedMedia);

logoutBtn.addEventListener("click", () => {
  currentUser = null;
  openMenuId = null;
  openCommentIds.clear();
  localStorage.setItem("currentUser", JSON.stringify(currentUser));
  renderApp();
});

selfProfileAvatarBtn.dataset.email = "__self__";
selfProfileNameBtn.dataset.email = "__self__";

friendsList.addEventListener("click", handleUserListClick);
peopleList.addEventListener("click", handleUserListClick);
document.addEventListener("click", (event) => {
  const profileTrigger = event.target.closest(".profile-trigger");
  if (profileTrigger && profileTrigger.closest("#posts")) {
    const email = profileTrigger.dataset.email;
    if (email) openProfileViewByEmail(email);
  }
});

postsContainer.addEventListener("click", handlePostActions);

document.addEventListener("click", (event) => {
  const clickedInsideMenu = event.target.closest(".menu-wrap");
  if (!clickedInsideMenu && openMenuId !== null) {
    openMenuId = null;
    renderPosts();
  }
});

closeProfileViewBtn.addEventListener("click", closeProfileViewModal);
closeProfileViewOverlay.addEventListener("click", closeProfileViewModal);

profileFriendActionBtn.addEventListener("click", () => {
  const email = profileFriendActionBtn.dataset.email;
  if (email) toggleFriend(email);
});

profileEditSelfBtn.addEventListener("click", () => {
  closeProfileViewModal();
  openSettingsModal();
});

normalizeAllData();
saveData();
renderApp();