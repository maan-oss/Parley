# The film shown while a SIM is out of the phone

Fifteen seconds, on a loop, without sound: the phone fell asleep without its SIM, Biscuit throws it and misses, Pip flies it in,
the phone wakes and everyone dances. Shown by `SimWait` (`ui/auth/SimPages.kt`); the app's file is `res/raw/sim_film.mp4`, its
still `res/drawable-nodpi/sim_film.webp`.

`film.html` draws any moment of it (`draw(seconds)`). It needs `art/`: the characters cut from `design/stickers/sheets` with their
white edge taken off, 640 px, feet at 0.895 of the height, and `room.png`, a painted bedside table at night. `shoot.mjs` films it
at 960 x 1280; with a list of seconds it makes a contact sheet instead.
