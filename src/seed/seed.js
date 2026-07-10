require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const mongoose = require('mongoose');
const Team = require('../models/Team');
const Match = require('../models/Match');
const User = require('../models/User');

const teamsData = [
  // A1 - Đôi nam hạng nặng
  { name: 'Trung bình yếu', players: ['Từ Tú Tài', 'Nguyễn Minh Hoàng'], category: 'A', group: 'A1' },
  { name: 'Vui Là Chính', players: ['Nguyễn Bảo Trung', 'Nguyễn Tiến Duy'], category: 'A', group: 'A1' },
  { name: 'Đội A1-3', players: ['Lê Thị Thu Uyên', 'Trần Xuân Duyệt'], category: 'A', group: 'A1' },
  { name: 'Về ngủ cho khỏe', players: ['Lại Huy Trường', 'Trần Hữu Hưng'], category: 'A', group: 'A1' },
  { name: 'Viêm khớp Tâm Bình', players: ['Hoàng Quốc Đạt', 'Đỗ Minh Tiến'], category: 'A', group: 'A1' },
  // A2 - Đôi nam hạng nặng
  { name: 'Sát thủ si tình', players: ['Phạm Huy Hoàng', 'Trần Thanh Thế'], category: 'A', group: 'A2' },
  { name: 'Sbu2 last hope', players: ['Nguyễn Ngọc Dũng', 'Nguyễn Như Hoàng'], category: 'A', group: 'A2' },
  { name: 'DoubleSmash', players: ['Phạm Duy Linh', 'Nguyễn Vân Anh'], category: 'A', group: 'A2' },
  { name: 'Chỉ đánh Thứ 7', players: ['Đặng Quân Bảo', 'Phạm Quang Định'], category: 'A', group: 'A2' },
  { name: 'Không nhất cũng nhì', players: ['Nguyễn Đình Tới', 'Đỗ Ngọc Bốn'], category: 'A', group: 'A2' },
  // B1 - Đôi nam hạng nhẹ
  { name: 'Hướng về quán bia🍺', players: ['Đàm Việt Hoàng', 'Hà Quang Tùng'], category: 'B', group: 'B1' },
  { name: 'Thế mà lại hay', players: ['Phạm Đức Mạnh', 'Trần Thế Chiến'], category: 'B', group: 'B1' },
  { name: 'chuối free', players: ['Đoàn Duy Chinh', 'Nguyễn Minh Duy'], category: 'B', group: 'B1' },
  { name: 'Màu nước mắt', players: ['Đào Quang Huy', 'Phan Công Minh'], category: 'B', group: 'B1' },
  { name: 'Kền kền trắng', players: ['Ngô Tuấn Anh', 'Lê Đình Hoàng Anh'], category: 'B', group: 'B1' },
  { name: 'Nam trái Hiếu phải', players: ['Nguyễn Văn Hiếu', 'Nguyễn Thành Nam'], category: 'B', group: 'B1' },
  // B2 - Đôi nam hạng nhẹ
  { name: 'Lò vi sóng', players: ['Hoàng Đình Hiếu', 'Lò Văn Quân'], category: 'B', group: 'B2' },
  { name: 'AND', players: ['Đỗ Ngọc Anh', 'Trần Xuân Duyệt'], category: 'B', group: 'B2' },
  { name: 'Trung Nguyên Legend', players: ['Quách Trung Nguyên', 'Hà Văn Huy'], category: 'B', group: 'B2' },
  { name: 'Đội B2-4', players: ['Nguyễn Khả Tú', 'Lê Quốc Việt'], category: 'B', group: 'B2' },
  { name: 'Lết qua vòng bảng', players: ['Dương Văn Lực', 'Phạm Hoàng Giang'], category: 'B', group: 'B2' },
  { name: 'Thở Oxi', players: ['Cam Tiến Toàn', 'Nguyễn Đỗ Cao Sơn'], category: 'B', group: 'B2' },
  // C1 - Đôi nam nữ
  { name: 'Gặp đâu đánh đó', players: ['Nguyễn Thị Hồng Hà', 'Phạm Đức Mạnh'], category: 'C', group: 'C1' },
  { name: "AN'T Matter", players: ['Đỗ Ngọc Anh', 'Hà Quang Tùng'], category: 'C', group: 'C1' },
  { name: 'Chưa đủ WOW 😌', players: ['Nguyễn Thị Thu Uyên', 'Đoàn Duy Chinh'], category: 'C', group: 'C1' },
  { name: 'Nơi này có Anh', players: ['Vũ Mai Anh', 'Nguyễn Văn Hiếu'], category: 'C', group: 'C1' },
  // C2 - Đôi nam nữ
  { name: 'Bơ Xoài', players: ['Ngô Thị Thu Trang', 'Cam Tiến Toàn'], category: 'C', group: 'C2' },
  { name: 'Đừng để cầu rơi', players: ['Phạm Thu Thủy', 'Dương Văn Lực'], category: 'C', group: 'C2' },
  { name: 'Ngô Sắn', players: ['Lê Nguyễn Tuyết Ngọc', 'Nguyễn Dương Minh'], category: 'C', group: 'C2' },
  { name: 'En Gen', players: ['Tạ Kiều Yến', 'Quách Trung Nguyên'], category: 'C', group: 'C2' },
];

// Match schedule - [matchNumber, date, time, court, team1Name, team2Name, category]
const matchesData = [
  // Day 1 - 11/07
  [1, '11/07', '8:30', 1, 'Trung bình yếu', 'Vui Là Chính', 'A'],
  [1, '11/07', '8:30', 2, "AN'T Matter", 'Nơi này có Anh', 'C'],
  [1, '11/07', '8:30', 3, 'chuối free', 'Màu nước mắt', 'B'],
  [1, '11/07', '8:30', 4, 'Trung Nguyên Legend', 'Đội B2-4', 'B'],

  [2, '11/07', '8:45', 1, 'Đội A1-3', 'Về ngủ cho khỏe', 'A'],
  [2, '11/07', '8:45', 2, 'Đừng để cầu rơi', 'Ngô Sắn', 'C'],
  [2, '11/07', '8:45', 3, 'Lò vi sóng', 'Thở Oxi', 'B'],
  [2, '11/07', '8:45', 4, 'Thế mà lại hay', 'Kền kền trắng', 'B'],

  [3, '11/07', '9:00', 1, 'Sbu2 last hope', 'Không nhất cũng nhì', 'A'],
  [3, '11/07', '9:00', 2, 'Gặp đâu đánh đó', 'Nơi này có Anh', 'C'],
  [3, '11/07', '9:00', 3, 'DoubleSmash', 'Chỉ đánh Thứ 7', 'A'],
  [3, '11/07', '9:00', 4, 'Hướng về quán bia🍺', 'Nam trái Hiếu phải', 'B'],

  [4, '11/07', '9:15', 1, 'Trung bình yếu', 'Viêm khớp Tâm Bình', 'A'],
  [4, '11/07', '9:15', 2, 'Bơ Xoài', 'En Gen', 'C'],
  [4, '11/07', '9:15', 3, 'AND', 'Lết qua vòng bảng', 'B'],
  [4, '11/07', '9:15', 4, 'Lò vi sóng', 'Đội B2-4', 'B'],

  [5, '11/07', '9:30', 1, 'Về ngủ cho khỏe', 'Vui Là Chính', 'A'],
  [5, '11/07', '9:30', 2, 'Nơi này có Anh', 'Chưa đủ WOW 😌', 'C'],
  [5, '11/07', '9:30', 3, 'Hướng về quán bia🍺', 'Kền kền trắng', 'B'],
  [5, '11/07', '9:30', 4, 'Màu nước mắt', 'Thế mà lại hay', 'B'],

  [6, '11/07', '9:45', 1, 'Sát thủ si tình', 'Không nhất cũng nhì', 'A'],
  [6, '11/07', '9:45', 2, 'Bơ Xoài', 'Ngô Sắn', 'C'],
  [6, '11/07', '9:45', 3, 'AND', 'Trung Nguyên Legend', 'B'],
  [6, '11/07', '9:45', 4, 'Lò vi sóng', 'Lết qua vòng bảng', 'B'],

  [7, '11/07', '10:00', 1, 'Sbu2 last hope', 'DoubleSmash', 'A'],
  [7, '11/07', '10:00', 3, 'Kền kền trắng', 'chuối free', 'B'],
  [7, '11/07', '10:00', 4, 'Nam trái Hiếu phải', 'Màu nước mắt', 'B'],

  [8, '11/07', '10:15', 1, 'Trung bình yếu', 'Về ngủ cho khỏe', 'A'],
  [8, '11/07', '10:15', 2, 'Vui Là Chính', 'Đội A1-3', 'A'],
  [8, '11/07', '10:15', 3, 'Thở Oxi', 'Đội B2-4', 'B'],
  [8, '11/07', '10:15', 4, 'Lết qua vòng bảng', 'Trung Nguyên Legend', 'B'],

  [9, '11/07', '10:30', 1, 'Sát thủ si tình', 'Chỉ đánh Thứ 7', 'A'],
  [9, '11/07', '10:30', 2, "AN'T Matter", 'Chưa đủ WOW 😌', 'C'],
  [9, '11/07', '10:30', 3, 'Nam trái Hiếu phải', 'Thế mà lại hay', 'B'],

  [10, '11/07', '10:45', 1, 'Không nhất cũng nhì', 'DoubleSmash', 'A'],
  [10, '11/07', '10:45', 2, 'En Gen', 'Đừng để cầu rơi', 'C'],
  [10, '11/07', '10:45', 3, 'Màu nước mắt', 'Kền kền trắng', 'B'],

  [11, '11/07', '11:00', 1, 'Viêm khớp Tâm Bình', 'Đội A1-3', 'A'],
  [11, '11/07', '11:00', 3, 'Hướng về quán bia🍺', 'chuối free', 'B'],

  [12, '11/07', '11:15', 1, 'Chỉ đánh Thứ 7', 'Sbu2 last hope', 'A'],
  [12, '11/07', '11:15', 2, 'Ngô Sắn', 'En Gen', 'C'],
  [12, '11/07', '11:15', 3, 'Lết qua vòng bảng', 'Thở Oxi', 'B'],

  [13, '11/07', '11:30', 1, 'Sát thủ si tình', 'DoubleSmash', 'A'],
  [13, '11/07', '11:30', 3, 'Thế mà lại hay', 'chuối free', 'B'],

  [14, '11/07', '11:45', 1, 'Trung bình yếu', 'Đội A1-3', 'A'],
  [14, '11/07', '11:45', 2, 'Bơ Xoài', 'Đừng để cầu rơi', 'C'],
  [14, '11/07', '11:45', 3, 'Kền kền trắng', 'Nam trái Hiếu phải', 'B'],

  // Day 2 - 12/07
  [15, '12/07', '8:00', 1, 'Chỉ đánh Thứ 7', 'Không nhất cũng nhì', 'A'],
  [15, '12/07', '8:00', 2, 'Gặp đâu đánh đó', 'Chưa đủ WOW 😌', 'C'],
  [15, '12/07', '8:00', 3, 'Hướng về quán bia🍺', 'Màu nước mắt', 'B'],
  [15, '12/07', '8:00', 4, 'Lò vi sóng', 'Trung Nguyên Legend', 'B'],

  [16, '12/07', '8:15', 1, 'Sát thủ si tình', 'Sbu2 last hope', 'A'],
  [16, '12/07', '8:15', 3, 'Đội B2-4', 'Lết qua vòng bảng', 'B'],
  [16, '12/07', '8:15', 4, 'Thở Oxi', 'AND', 'B'],

  [17, '12/07', '8:30', 1, 'Về ngủ cho khỏe', 'Viêm khớp Tâm Bình', 'A'],
  [17, '12/07', '8:30', 2, 'chuối free', 'Nam trái Hiếu phải', 'B'],
  [17, '12/07', '8:30', 3, 'Hướng về quán bia🍺', 'Thế mà lại hay', 'B'],
  [17, '12/07', '8:30', 4, 'Vui Là Chính', 'Viêm khớp Tâm Bình', 'A'],

  [18, '12/07', '8:45', 2, 'Trung Nguyên Legend', 'Thở Oxi', 'B'],
  [18, '12/07', '8:45', 4, 'Đội B2-4', 'AND', 'B'],

  [19, '12/07', '9:00', 2, 'Gặp đâu đánh đó', "AN'T Matter", 'C'],

  [20, '12/07', '9:15', 1, 'Lò vi sóng', 'AND', 'B'],
];

async function seed() {
  try {
    await mongoose.connect(process.env.DATABASE_MG_URL);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Team.deleteMany({});
    await Match.deleteMany({});
    await User.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create admin user
    await User.create({ username: 'chinhdd', password: 'chinhdd' });
    console.log('👤 Created admin user: chinhdd');

    // Create teams
    const teams = await Team.insertMany(teamsData);
    console.log(`🏸 Created ${teams.length} teams`);

    // Build team name → id map
    const teamMap = {};
    for (const team of teams) {
      teamMap[team.name] = team._id;
    }

    // Create matches
    let globalMatchNumber = 1;
    const matchDocs = [];
    for (const m of matchesData) {
      const [, date, time, court, team1Name, team2Name, category] = m;
      const team1Id = teamMap[team1Name];
      const team2Id = teamMap[team2Name];

      if (!team1Id) {
        console.error(`❌ Team not found: "${team1Name}"`);
        continue;
      }
      if (!team2Id) {
        console.error(`❌ Team not found: "${team2Name}"`);
        continue;
      }

      matchDocs.push({
        matchNumber: globalMatchNumber++,
        date,
        time,
        court,
        category,
        round: 'group',
        team1: team1Id,
        team2: team2Id,
      });
    }

    const matches = await Match.insertMany(matchDocs);
    console.log(`📋 Created ${matches.length} group stage matches`);

    console.log('\n✅ Seed completed successfully!');
    console.log(`   Teams: ${teams.length}`);
    console.log(`   Matches: ${matches.length}`);
    console.log(`   Admin: chinhdd / chinhdd`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
}

seed();
