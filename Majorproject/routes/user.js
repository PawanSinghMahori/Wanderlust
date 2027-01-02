const express = require('express');
const router = express.Router();
const User = require('../models/user.js');  
const wrapAsync = require('../utils/wrapAsync.js');
const passport = require('passport');


router.get('/signup', (req, res) => {
    res.render('users/signup.ejs');
});

router.post('/signup', wrapAsync(async (req, res) => {
    try {
        let { username, email, password } = req.body;
        const newUser = new User({ email, username });
        const registeredUser = await User.register(newUser, password);
        console.log(registeredUser);
        req.flash('success', 'Welcome to Wanderlust!');
        res.redirect('/listings');
    } catch (err) {
        req.flash('error', err.message);
        res.redirect('/signup');
    }
}));

router.get('/login', (req, res) => {
    res.render('users/login.ejs');
});

router.post('/login', wrapAsync(async (req, res) => {
    const { username, password } = req.body;
    const user = await User.findOne({ username });
    if (!user) {
        req.flash('error', 'Invalid username or password');
        res.redirect('/login');
    } else {
        // Implement login logic here
        req.flash('success', 'Welcome back!');
        res.redirect('/listings');
    }
}));

router.post('/login', passport.authenticate('local', {
    failureFlash: true,
    failureRedirect: '/login',
    
}));
     async (req, res) => {
        req.flash('success', 'Welcome back!');
        const redirectUrl = req.session.returnTo || '/listings';
        delete req.session.returnTo;
        res.redirect(redirectUrl);
    }

module.exports = router;