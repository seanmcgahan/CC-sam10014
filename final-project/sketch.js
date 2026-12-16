let video;
let handPose;
let hands = [];

let fingerX;
let fingerY;

// starting position of pipes / gates
let start = 700;
let start2 = 1100;
let start3 = 1500;

let speed = 3; // speed pipes move across at

let speedBoost = 0; // boost for the squares

let square = [];
let numSquare = 20;

let pipes = [];
let numPipe = 1;

// state of game
let gameOver = false;
let menu = true;
let getReady = true;
let countdown = true;
let fishDead = false;

// countdown logic
let countdownNumber = 3;
let countdownStart = 0;

// score logic
let score = 0;
let highScore = 0;

// visual style
let reefTop; // top part of the reef, placed over pipe
let reefBottom; // bottom part of the reef, placed over pipe
let reefBottomFlipped; // flipped bottom part of the reef, placed over pipe
let reefTopFlipped; // flipped top part of the reef, placed over pipe
let deadFish; // image of the dead fish character
let crabRed1; // image of red crab
let crabBlue1; // image of blue crab
let crabBrown1; // image of brown crab

// fish animation
let fishAnimation = [];
let fish; // image of the fish character
let fishDown;
let fishMid;
let fishUp;

// animation parameters

let crabImages = []; // array to hold crab images

// moviing pipe height
let movingPipe = 0;
let amplitude = 20; // amplitude of the sine wave
let PipeSpeed = 0.03; // speed of the sine wave

let oceanFont;

let oceanFont2;

// sound
let underwaterSound;

// class of squares
class Square {
    constructor(mySize) {
        this.diam = mySize;
        this.col = color(random(255), random(255), random(255));

        // this.xpos = random(this.diam, width - this.diam);
        this.xpos = -1000 + random(0, 200);
        this.ypos = random(this.diam, height - this.diam);

        this.xspeed = random(1, 5);
        this.yspeed = 0;

        this.img = random(crabImages);
    }

    update() {
        this.xpos += this.xspeed;

        if (this.xpos > width + this.diam / 2) {
            this.xpos = -this.diam / 2 - 20;
        }
    }

    render() {
        push();
        translate(this.xpos, this.ypos);
        angleMode(DEGREES);
        rotate(frameCount * 2);
        noStroke(); 
        // fill(this.col);
        noFill();
        rectMode(CENTER);
        // rect(0, 0, this.diam, this.diam);
            imageMode(CENTER);
            image(this.img, 0, 0, this.diam, this.diam);
        pop();
    }

    reset() {
        this.xpos = -1000 + random(0, 200);
        this.ypos = random(this.diam, height - this.diam);
    }
}

// pipe class
class Pipe {
    constructor(pipeX, topY, bottomY) {
        this.pipeX = pipeX;
        this.startingPipeX = pipeX;
        this.topY = topY;
        this.bottomY = bottomY;
        this.width = 55;
        this.height = 305

        this.xspeed = speed;
        this.passed = false;

        // offset for oscilation
        // I did have to use some assistance from the week 7 class llm to get this oscilation to work. 
        // Was initially trying to add the sin movement to the starting positions entered further down, but that didn't work
        this.offset = random(-50, 50); // random offset for the sine wave

    }

    update() {
        this.pipeX -= speed + speedBoost;
        if (this.pipeX < -this.width) {
            this.pipeX = width;
            this.passed = false;
        }
    // having the pipes/seaweed/reef thingies move organically up and down
        this.updown = sin(frameCount * PipeSpeed * this.offset) * amplitude;
    }

    display(reefTop, reefBottom, reefTopFlipped, reefBottomFlipped) {
        push();
        noStroke();
        noFill();
        // rect(this.pipeX, this.topY, this.width, this.height);
        if (floor(millis() / 1000) % 2 == 0) {
            image(reefTopFlipped, this.pipeX - 16, this.topY + this.updown, this.width, this.height);
        } else {
            image(reefTop, this.pipeX - 16, this.topY + this.updown, this.width, this.height);
        }
        // rect(this.pipeX, this.bottomY, this.width, this.height);
        if (floor(millis() / 1000) % 2 == 0) {
            image(reefBottomFlipped, this.pipeX - 16, this.bottomY + this.updown, this.width, this.height);
        } else {
            image(reefBottom, this.pipeX - 16, this.bottomY + this.updown, this.width, this.height);
        }
        pop();
    }

    // reset pipe position
    reset() {
        this.pipeX = this.startingPipeX;
        this.passed = false;
    }
}




async function setup() {
    createCanvas(1200, 600);

    // pipe random heights
let pipe1TopHeight = random(-200, 0);
let pipe1BottomHeight = pipe1TopHeight + 500;

let pipe2TopHeight = random(-200, 0);
let pipe2BottomHeight = pipe2TopHeight + 500;


let pipe3TopHeight = random(-200, 0);
let pipe3BottomHeight = pipe3TopHeight + 500;

// font
oceanFont = await loadFont('assets/BLUE OCEAN.ttf');
oceanFont2 = await loadFont('assets/The Ocean.ttf');

// sound
underwaterSound = await loadSound('assets/Underwater.mp3');


// load fish image
    // fish = await loadImage('assets/fish1.png');
    reefTop = await loadImage('assets/Reef Top.png');
    reefBottom = await loadImage('assets/Reef Bottom.png');
    reefBottomFlipped = await loadImage('assets/Reef bottom flipped.png');
    reefTopFlipped = await loadImage('assets/Reef Top flipped.png');
    deadFish = await loadImage('assets/Fish Dead.png');
    // crabRed1 = await loadImage('assets/Crab Red1.png');
    // crabBlue1 = await loadImage('assets/Crab Blue1.png');
    crabImages[0] = await loadImage('assets/Crab Red1.png');
    crabImages[1] = await loadImage('assets/Crab Blue1.png');
    crabImages[2] = await loadImage('assets/Crab Brown1.png');
    crabImages[3] = await loadImage('assets/Crab Red2.png');

    // sprite animation for fish
    fishAnimation[0] = await loadImage('assets/Fish1.png');
    fishAnimation[1] = await loadImage('assets/Fish Down Frame.png');
    fishAnimation[2] = await loadImage('assets/Fish2.png');
    fishAnimation[3] = await loadImage('assets/Fish Up Frame.png');

    for (let i = 0; i < numSquare; i++) {
        square.push(new Square(random(10, 50)));
    }

    for (let i = 0; i < numPipe; i++) {
        pipes.push(new Pipe(1400, pipe1TopHeight, pipe1BottomHeight));
        pipes.push(new Pipe(1800, pipe2TopHeight, pipe2BottomHeight));
        pipes.push(new Pipe(2200, pipe3TopHeight, pipe3BottomHeight));
    }


// ml set up
    handPose = await ml5.handPose({ maxHands: 1, flipped: true });

    video = createCapture(VIDEO, { flipped: true });
    video.size(1200, 600);
    video.hide();


    handPose.detectStart(video, gotHands);
}

function drawFish() {
let animationRate = frameCount % 60;

    if (!gameOver) {
            // push();
            // imageMode(CENTER);
            // image(fish, fingerX, fingerY, 40, 40);
            // pop();
            if (animationRate < 15) {
                push();
                imageMode(CENTER);
                image(fishAnimation[0], fingerX, fingerY, 40, 40);
                pop();
            } else if (animationRate < 30) {
                push();
                imageMode(CENTER);
                image(fishAnimation[1], fingerX, fingerY, 40, 40);
                pop();
            } else if (animationRate < 45) {
                push();
                imageMode(CENTER);
                image(fishAnimation[2], fingerX, fingerY, 40, 40);
                pop();
            }
            else if (animationRate < 60) {
                push();
                imageMode(CENTER);
                image(fishAnimation[3], fingerX, fingerY, 40, 40);
                pop();
            }
    } else {
        push();
        imageMode(CENTER);
        image(deadFish, fingerX, fingerY, 40, 40);
        pop();
    }
}


function draw() {

// load menu screen
    if (menu) {
        background(0, 35, 102);
        fill(18, 219, 241);
        stroke(5);
        textAlign(CENTER, CENTER);
        textSize(80);
        textFont(oceanFont);
        text('Gulf Stream', width / 2, height / 2);
        fill(255);
        textSize(20);
        textFont(oceanFont2);
        text('Press Space To Begin', width / 2, height / 2 + 100);
        return;
    }

    // dectect hands for get ready screen
        if (hands.length > 0) {
        fingerX = hands[0].index_finger_tip.x;
        fingerY = hands[0].index_finger_tip.y;
        }


        
// get ready screen
    if (getReady) {
        background(0, 35, 102);
        fill(18, 219, 241);
        stroke(5);
        textAlign(CENTER, CENTER);
        textSize(80);
        textFont(oceanFont);
        text('Get Ready!', width / 2, height / 4);
        fill(255);
        textFont(oceanFont2);
        textSize(20);
        text('Use your index finger to navigate through the seaweed gates and avoid the crustaceans!', width / 2, height / 2);
        textSize(20); 
        text('Press Space When You Are Ready to Start', width / 2, height / 2 + 100);
        textFont('Georgia');
        textSize(12);
        text('Ensure you are in a well lit area and your finger/hand is visible to the camera', width / 2, 580);

    

        // draw fish
        drawFish();
        return;
    }

    //countdown
    if (countdown) {
        background(0, 35, 102);
        fill(255);
        stroke(5);
        textAlign(CENTER, CENTER);
        textSize(80);
        textFont(oceanFont);
        // countdown from 3
        countdownNumber = 3 - Math.floor((millis() - countdownStart) / 1000);
        text(countdownNumber, width / 2, height / 2);


        // draw fish
        drawFish();

        // when reaching 0
        if (countdownNumber === 0) {
            countdown = false;
        }
        return;
    }

    background(0, 35, 102);
    //image(video, 0, 0, width, height);

    
     if (score >= 60) {
        speed = 9;
        speedBoost = 3;
     }  else if (score >= 50) {
        speed = 8;
        speedBoost = 2.5;
     }  else if (score >= 40) {
        speed = 7;
        speedBoost = 2;
     }  else if (score >= 30) {
        speed = 6;
        speedBoost = 1.5;
    }   else if (score >= 20) {
        speed = 5;
        speedBoost = 1;
    }   else if (score >= 10) {
        speed = 4;
        speedBoost = 0.5;
    }   


    for (let i = 0; i < square.length; i++) {
        square[i].update();
        square[i].render();
    }

    for (let i = 0; i < pipes.length; i++) {
        pipes[i].update();
        pipes[i].display(reefTop, reefBottom, reefTopFlipped, reefBottomFlipped);
    }



    if (hands.length > 0) {
        fingerX = map(hands[0].index_finger_tip.x, 100, 1100, 0, 1200);
        // fingerX = hands[0].index_finger_tip.x;
        fingerY = hands[0].index_finger_tip.y;




        //detect character collision with squares/crabs
        for (let i = 0; i < square.length; i++) {

            let sq = square[i];

            let insideX = fingerX > sq.xpos - sq.diam / 2 && fingerX < sq.xpos + sq.diam / 2;
            let insideY = fingerY > sq.ypos - sq.diam / 2 && fingerY < sq.ypos + sq.diam / 2;

            if (insideX && insideY) {
                // collision
                gameOver = true;
                // noLoop(); // stop the game loop on collision
            }
        }

    

        // detect collision with pipes class
        for (let i = 0; i < pipes.length; i++) {
            let pipe = pipes[i];

            let insidePipeX = fingerX > pipe.pipeX && fingerX < pipe.pipeX + 25;

            let hitTopPipe = fingerY > pipe.topY && fingerY < pipe.topY + 300;
            let hitBottomPipe = fingerY > pipe.bottomY && fingerY < pipe.bottomY + 300;

            if (insidePipeX && (hitTopPipe || hitBottomPipe)) {
                // collision
                gameOver = true;
                // noLoop(); // stop the game loop on collision
            }
        }

         // draw fish character
        drawFish();
        


        if (gameOver) {
            push();
            fill(18, 219, 241);
            stroke(5);
            textAlign(CENTER, CENTER);
            textSize(80);
            text('Game Over', width / 2, height / 2);
            fill(255);
            textSize(20);
            text('Press space to continue', width / 2, height / 2 + 175);
            text('Press "M" to return to menu', width / 2, height / 2 + 225);
            text('High Score: ' + highScore, width / 2, height / 2 - 200);
            pop();

            speed = 3; // reset speed 
            speedBoost = 0; // reset speed boost

            noLoop(); // stop the game loop on collision

        
        }

    }
   

    // new scoring
    for (let i = 0; i < pipes.length; i++) {
        if (!pipes[i].passed && fingerX > pipes[i].pipeX + 25) {
            score++;
            pipes[i].passed = true;
        }
    }

    if (score > highScore) {
        highScore = score;
    }

    // draw score
        push();
        fill('white');
        stroke(5);
        textAlign(CENTER, CENTER);
        textSize(40);
        text(score, width/2, 50);
        pop();
}
        

function gotHands(results) {
    hands = results;
}

function keyPressed() {

    underwaterSound.play();


    if (key === ' ' && gameOver) {
        gameOver = false;
        score = 0; // reset the score
        // speed = 3; // reset speed
        loop(); // restart
    }

    if (key === 'm' && gameOver) {
        menu = true;
        loop();
        //reset squares
        for (let i = 0; i < square.length; i++) {
            square[i].reset();
        }
        //reset pipes
        for (let i = 0; i < pipes.length; i++) {
            pipes[i].reset();
        }
        score = 0;
    }

    if (key === ' ' && menu) {
        menu = false; 
        getReady = true;
    }

    else if (key === ' ' && getReady) {
        menu = false;
        getReady = false;
        countdown = true;
        // start coundown on this keypress!!
        countdownStart = millis();
        // loop(); // restart
    }

    else if (key === ' ' && countdown) {
        menu = false;
        getReady = false;
        loop(); // restart
    }
}
