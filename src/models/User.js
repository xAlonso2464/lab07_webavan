import bcrypt from 'bcrypt';

import mongoose from 'mongoose';
const PASSWORD_REGEX = /^(?=.{8,})(?=.*[A-Z])(?=.*\d)(?=.*[#\$%&\*@]).*$/;


const UserSchema = new mongoose.Schema({
email: {
type: String,
required: true,
unique: true,
lowercase: true,
trim: true
},
password: {
type: String,
required: true,
minlength: 8,
validate: {
validator: function (v) {
// Only validate plain-text passwords (when creating or updating via user input)
// If password is already hashed (starts with $2b$), skip regex check
if (!v) return false;
if (v.startsWith('$2')) return true;
return PASSWORD_REGEX.test(v);
},
message: 'Password must be at least 8 chars, contain one uppercase, one digit and one special (# $ % & * @)'
}
},
name: { type: String },
lastName: { type: String, required: true },
phoneNumber: { type: String, required: true },
birthdate: { type: Date, required: true },
url_profile: { type: String },
address: { type: String },
roles: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Role' }]
}, { timestamps: true });


// Virtual age
UserSchema.virtual('age').get(function () {
if (!this.birthdate) return null;
const diff = Date.now() - this.birthdate.getTime();
return Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000));
});


// When converting to JSON, include virtuals
UserSchema.set('toJSON', { virtuals: true });
UserSchema.set('toObject', { virtuals: true });


// Hash password if modified
UserSchema.pre('save', async function (next) {
if (!this.isModified('password')) return next();
const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS ?? '10', 10);
this.password = await bcrypt.hash(this.password, saltRounds);
next();
});


export default mongoose.model('User', UserSchema);