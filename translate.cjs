const fs = require('fs');

const replacements = [
  // MessageArea.tsx
  ['<h2>Chào mừng!</h2>', '<h2>Welcome!</h2>'],
  ['<p>Chọn cuộc trò chuyện hoặc tìm người dùng để bắt đầu</p>', '<p>Select a conversation or find a user to start</p>'],
  ['title="Mở danh sách chat"', 'title="Open chat list"'],
  ["'Đang hoạt động' : 'Offline'", "'Online' : 'Offline'"],
  ['title="Cài đặt nhóm"', 'title="Group settings"'],
  ['title="Thêm thành viên"', 'title="Add member"'],
  ['placeholder="Tìm kiếm người dùng để thêm..."', 'placeholder="Search for users to add..."'],
  ["đang gõ...", "is typing..."],
  
  // MessageBubble.tsx
  ['<span className="message-read-status">✓ Đã xem</span>', '<span className="message-read-status">✓ Read</span>'],
  
  // MessageInput.tsx
  ['placeholder="Nhập tin nhắn..."', 'placeholder="Type a message..."'],
  ['title="Gửi (Enter)"', 'title="Send (Enter)"'],
  
  // RightPanel.tsx
  ["setError('Tên không được để trống')", "setError('Name cannot be empty')"],
  ["setError(err.response?.data?.message || 'Đã có lỗi xảy ra')", "setError(err.response?.data?.message || 'An error occurred')"],
  ["if (!window.confirm('Bạn có chắc chắn muốn rời khỏi nhóm này không?')) return", "if (!window.confirm('Are you sure you want to leave this group?')) return"],
  ["setError(err.response?.data?.message || 'Không thể rời nhóm')", "setError(err.response?.data?.message || 'Failed to leave group')"],
  ["const title = isGroup ? 'Cài đặt Nhóm' : 'Hồ sơ Cá nhân'", "const title = isGroup ? 'Group Settings' : 'User Profile'"],
  ['title="Đóng"', 'title="Close"'],
  ["Tên {isGroup ? 'nhóm' : 'hiển thị'}", "{isGroup ? 'Group Name' : 'Display Name'}"],
  ["placeholder={`Nhập tên ${isGroup ? 'nhóm' : 'của bạn'}...`}", "placeholder={`Enter ${isGroup ? 'group' : 'your'} name...`}"],
  ["Ảnh đại diện", "Avatar"],
  ["<span className=\"text-xs text-[var(--text-muted)]\">Hoặc dùng link ảnh tự chọn:</span>", "<span className=\"text-xs text-[var(--text-muted)]\">Or use a custom image URL:</span>"],
  ['placeholder="Nhập URL ảnh..."', 'placeholder="Enter image URL..."'],
  ['<h3 className="form-label mb-2">Thành viên ({conversation.users.length})</h3>', '<h3 className="form-label mb-2">Members ({conversation.users.length})</h3>'],
  ['<span className="text-[0.9375rem] whitespace-nowrap">Rời nhóm</span>', '<span className="text-[0.9375rem] whitespace-nowrap">Leave group</span>'],
  ["<span className=\"text-[0.9375rem]\">{loading ? 'Đang lưu...' : 'Lưu thay đổi'}</span>", "<span className=\"text-[0.9375rem]\">{loading ? 'Saving...' : 'Save changes'}</span>"],

  // Sidebar.tsx
  ['>Tin nhắn<', '>Messages<'],
  ['title="Tạo nhóm"', 'title="Create group"'],
  ['title="Tìm người dùng"', 'title="Find users"'],
  ['title="Đóng sidebar"', 'title="Close sidebar"'],
  ['placeholder="Tên nhóm..."', 'placeholder="Group name..."'],
  ['placeholder="Tìm kiếm người dùng..."', 'placeholder="Search users..."'],
  ['>Tạo nhóm<', '>Create group<'],
  ['<p>Chưa có cuộc trò chuyện</p>', '<p>No conversations yet</p>'],
  ['<p className="text-muted">Bắt đầu bằng cách tìm kiếm người dùng</p>', '<p className="text-muted">Start by searching for a user</p>'],
  ['title="Cài đặt cá nhân"', 'title="Profile settings"'],
  ['title="Giao diện Sáng/Tối"', 'title="Toggle theme"'],
  ['title="Đăng xuất"', 'title="Logout"'],

  // Auth pages
  ['<p className="auth-subtitle">Đăng nhập vào hệ thống</p>', '<p className="auth-subtitle">Login to your account</p>'],
  ['<span>Chưa có tài khoản? </span>', "<span>Don't have an account? </span>"],
  ['<Link to="/register" className="auth-link">Đăng ký ngay</Link>', '<Link to="/register" className="auth-link">Register now</Link>'],
  ["{...register('email', { required: 'Email là bắt buộc' })}", "{...register('email', { required: 'Email is required' })}"],
  ['<label className="form-label">Mật khẩu</label>', '<label className="form-label">Password</label>'],
  ["{...register('password', { required: 'Mật khẩu là bắt buộc' })}", "{...register('password', { required: 'Password is required' })}"],
  ["{isSubmitting ? <span className=\"spinner\" /> : 'Đăng nhập'}", "{isSubmitting ? <span className=\"spinner\" /> : 'Login'}"],

  ['<p className="auth-subtitle">Tạo tài khoản mới</p>', '<p className="auth-subtitle">Create a new account</p>'],
  ['<span>Đã có tài khoản? </span>', '<span>Already have an account? </span>'],
  ['<Link to="/login" className="auth-link">Đăng nhập</Link>', '<Link to="/login" className="auth-link">Login</Link>'],
  ['<label className="form-label">Tên hiển thị</label>', '<label className="form-label">Display name</label>'],
  ["{...register('name', { required: 'Tên là bắt buộc' })}", "{...register('name', { required: 'Name is required' })}"],
  ['placeholder="Nhập tên của bạn"', 'placeholder="Enter your name"'],
  ["{...register('password', { required: 'Mật khẩu là bắt buộc', minLength: { value: 6, message: 'Tối thiểu 6 ký tự' } })}", "{...register('password', { required: 'Password is required', minLength: { value: 6, message: 'Minimum 6 characters' } })}"],
  ["{isSubmitting ? <span className=\"spinner\" /> : 'Đăng ký'}", "{isSubmitting ? <span className=\"spinner\" /> : 'Register'}"]
];

function processFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let original = content;
  
  replacements.forEach(([vn, en]) => {
    content = content.replaceAll(vn, en);
  });
  
  if (content !== original) {
    fs.writeFileSync(filePath, content);
    console.log('Updated', filePath);
  }
}

const files = [
  'src/components/chat/MessageArea.tsx',
  'src/components/chat/MessageBubble.tsx',
  'src/components/chat/MessageInput.tsx',
  'src/components/chat/RightPanel.tsx',
  'src/components/chat/Sidebar.tsx',
  'src/routes/(auth)/login.tsx',
  'src/routes/(auth)/register.tsx'
];

files.forEach(f => {
  const fullPath = `/Users/tuan/Learn/cpp/chatapp/${f}`;
  if (fs.existsSync(fullPath)) {
    processFile(fullPath);
  }
});

