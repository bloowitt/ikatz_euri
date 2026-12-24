Building the platformer
1. I want to build a browser-based, 2d side scrolling platformer. The protagonists are two cats, Euri and Ikatz. There are references of what Euri and Ikatz look like in the references folder.
2. open this in my Brave browser
3. the second level (the kitchen) is bugged - the collision box for the stovetop is weird and the cats bounce off it
4. continue
5. I want to try a more pixel-art style for the cat sprites
6. make them a bit higher-resolution (a bit more polished, but keeping the "pixely" look - closer to the ps2 generation than the snes)
7. Now we will remove the special abilities. The only controls are left, right, jump and pounce (which work for both cats). Ikatz has a stronger pounce and can keep his victims held for 5 seconds. Euri cannot hold the pouncees. Euri jumps 150% as high as Ikatz.
8. recover the down arrow to get down from ledges.
9. add an animation for the dropping off the ledges

The house

10. now we are going to change level design:

▎ Instead of sequential levels, we are going to be moving around a single "full house" map. The places and connections are as follows:

▎ - the hallway articulates the whole house. It is a light grey passage, with the living room at one end and the entrance hall at the other. along the hallway there are doors leading to the toilet, bureau, bedroom and kitchen
▎ - the entrance hall is a small room. to the left you can leave and enter the hallway. The backdrop is painted paper in the style of: https://www.leroymerlin.es/productos/papel-pintado-vinilo-naturaleza-beige-arbol-saint-honore-de-52cm-x-5m-lavable-metodo-de-pegado-adhesivo-82184514.html.
▎ - the living room is large. to the right you can leave and enter the hallway. The walls are beige. to the left you can leave and enter the balcony.
▎ - the balcony is larger than the hallway but shorter than the living room. The backdrop is a brick facade. There is an a/c compressor to the far left, a wooden bench, and clothes hanging from a clothes hanger in the ceiling. There is a white railing at hip height enclosing the space. To the right you can leave and enter the living room.
▎ - The toilet is a marbled green room. It has an automatic cat litter box, a toilet, an enclosed shower, and a washbasin with a mirror. you enter it through a door in the hallway and can go back through the same door.
▎ - the kitchen is a long space with a kitchen table and chairs. The backdrop is white ceramic tiles. There is a washing machine with shelves above it. You enter it through a door in the hallway and can go back to the hallway leaving on the left side of the kitchen.
▎ - The bedroom is light green and white striped background. It has a bed. You can leave from the left to go back to the hallway.
▎ - The bureau is light yellow. It has a desk and a bed. You can leave from the left to go back to the hallway.

▎ Note there is no gameplay yet, just the controls we already had (jump, get down, pounce, left, right, switch cat). The adventure begins in the kitchen. I want to test moving around this level design before adding gameplay.
11. switch the living room and entrance hall around (living room to the right of hallway, entrance hall to the left). Also switch the living room entrances (hallway from the left, balcony to the right.
12. now instead of going right off-screen from the living room, put a balcony door in to the right hand side of the living room. The balcony door is white framed, double body, sliding door. You go into it to go to the balcony. The balcony goes right to left from the door (so mirror the current state)

Publishing

13. push the changes to the remote repo
14. yes
15. switch the email address, yes. push changes as needed
16. keep the repo and nevermind the old commits, just keep it as clean as possible
17. also I'm happy with the repo set to public and gh pages serving the game

Story and gameplay

18. so now we are going to work on the script and gameplay. we are going to remove the title screen, and the game will begin with Ikatz by himself in the kitchen. Euri will not be available until we find him.

▎ There is a table in the kitchen with a plate with ham in it. The game beings with a fade from black and a scripted animation where Ikatz tries to jump to the kitchen table to steal the ham, but he cannot reach it (table is too high). He thinks "I cannot get there, but I know someone who can! My brother Euri. Let's find him!."

▎ The design of the kitchen room needs to change. From left to right, there will be: fridge, stove, cupboard, table (with ham on it), washing machine with shelves above it.
19. push the change
20. add a male person cooking at the stove, animated. The person looks like me from behind.
21. make the cook pixel art, not smooth, in the same style as the cats. the cook is naked with an apron. the cook´s hair is black, in a skin fade. the cook has a broad build, crossfit/rugby body. Pale complexion, hairy back and ass. Headphones on. blue slippers.
22. how many tokens have I spent on this session?
23. ok, make the cook less wide but similar build. put shorts on him and a tshirt.
24. euri is trapped inside a cat carrier on a small shoerack in the entrance hall.
25. After Euri is freed - the kitchen door is closed.
26. push the current changes
27. now, pouncing won't open the box, just throw it to the floor. Opening the carrier requires a key, and Ikatz's mission is going to be to find that key.
28. add a meow function with the M key

Languages, sound and the ending

29. insert a language translation system so it shows texts in the language of the user's browser
30. let the user disable meows and music separately
31. remove the pixel/smooth selector button. keep the smooth sprites, just don't use them.
32. merge the meows and sound selector into one "fx" selector. Also add a language selector in case the user wants to override.
33. After Euri is liberated, the kitchen door will open when the cats meow 4 times near the door.

▎ When Euri reaches the ham, he has to pounce on it so it falls to the floor. Once that happens, play an "ending" scripted animation where both cats take one slice of ham each and run away from the kitchen with them.
34. push the changes