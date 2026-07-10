const mongoose = require('mongoose');
const Match = require('./src/models/Match');
require('dotenv').config();

mongoose.connect(process.env.MONGODB_URI).then(async () => {
  const finalMatch = await Match.findOne({ round: 'final' });
  const semiMatch = await Match.findOne({ round: 'semi', isCompleted: true });
  console.log("FINAL TEAM 1:", finalMatch?.team1);
  console.log("FINAL TEAM 2:", finalMatch?.team2);
  console.log("SEMI WINNER:", semiMatch?.winner);
  
  if (semiMatch) {
    const allSemis = await Match.find({ category: semiMatch.category, round: 'semi' }).sort({ matchNumber: 1 });
    const semiIndex = allSemis.findIndex(s => s._id.toString() === semiMatch._id.toString());
    console.log("SEMI INDEX:", semiIndex);
    
    // simulate update
    if (finalMatch) {
        if (semiIndex === 0) finalMatch.team1 = semiMatch.winner;
        else finalMatch.team2 = semiMatch.winner;
        const result = await finalMatch.save();
        console.log("SIMULATE UPDATE TO TEAM 1:", result.team1);
    }
  }

  process.exit(0);
}).catch(console.error);
