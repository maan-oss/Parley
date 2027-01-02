# The film shown while a SIM is out of the phone

Forty-two seconds, one unbroken chase that ends where it begins. The phone sneezes its SIM out, to the top of a five-storey shelf; it
comes down by way of a record player, a row of books, a toy train, a toaster and a see-saw, with Biscuit always just too late; Boo
blows it home, everyone dances, and the phone feels another sneeze coming. Shown by `SimWait` (`ui/auth/SimPages.kt`), silent until
its sound key is tapped. The app's file is `res/raw/sim_film.mp4`, its still `res/drawable-nodpi/sim_film.webp`.

- `film.html` draws any moment of it (`frame(seconds)`), from `art/`: the drawings in `sheets/` cut apart (`biscuit`, `cast` and
  `props` are six to a sheet, in the order `film.html` names them; `b1` to `b5` are the floors, top to bottom), and some of the
  sticker characters with their white edge taken off.
- `shoot.mjs` films it at 960 x 1280; given seconds (`3,4.5` or `0:12:0.3`) it makes a contact sheet.
- `sound.py` makes the music and every noise, from nothing, on the same clock. 150 to the minute: a beat is 0.4 s.
