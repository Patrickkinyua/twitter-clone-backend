import mongoose from "mongoose";

const userschema = new mongoose.Schema ({
    username: {type: String, required: true, unique: true},
    fullname: {type: String, required: true},
    email: {type: String, required: true, unique: true},
    // store bcrypt hashed passwords (length ~60) => require minimum length instead
    password: {type: String, required: true, minlength:6},
    followers:[
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: []
        }
    ],
    following:[
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: []
        }
    ],

    profileimg:{type: String, default: ""},
    coverimg:{type: String, default: ""},
    bio:{type: String, default: ""},
    link:{type: String, default: ""},


},{ timestamps: true
});

const User = mongoose.model("User", userschema);

export default User;