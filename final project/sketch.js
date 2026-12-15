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


let square = [];
let numSquare = 20;

let pipes = [];
let numPipe = 1;

// state of game
let gameOver = false;
let menu = true;
let getReady = true;
let countdown = true;

// countdown logic
let countdownNumber = 3;
let countdownStart = 0;

// score logic
let score = 0;
let highScore = 0;

// visual style
let fish; // image of the fish character
let reefTop; // top part of the reef, placed over pipe
let reefBottom; // bottom part of the reef, placed over pipe
let reefBottomFlipped; // flipped bottom part of the reef, placed over pipe
let reefTopFlipped; // flipped top part of the reef, placed over pipe

// class of squares
class Square {
    constructor(mySize) {
        this.diam = mySize;
        this.col = color(random(255), random(255), random(255));

        // this.xpos = random(this.diam, width - this.diam);
        this.xpos = width + random(0, 200);
        this.ypos = random(this.diam, height - this.diam);

        this.xspeed = random(1, 5);
        this.yspeed = 0;

    }

    update() {
        this.xpos += this.xspeed;

        if (this.xpos > width + this.diam / 2) {
            this.xpos = -this.diam / 2 - 20;
        }
    }

    render() {
        noStroke(); 
        fill(this.col);
        push();
        rectMode(CENTER);
        rect(this.xpos, this.ypos, this.diam);
        pop();
    }

    reset() {
        this.xpos = width + random(0, 200);
        this.ypos = random(this.diam, height - this.diam);
    }
}

// pipe class
class Pipe {
    constructor(pipeX, topY, bottomY) {
        this.pipeX = pipeX;
        this.topY = topY;
        this.bottomY = bottomY;
        this.width = 55;
        this.height = 305

        this.xspeed = 3;
        this.passed = false;
    }

    update() {
        this.pipeX -= this.xspeed;
        if (this.pipeX < -this.width) {
            this.pipeX = width;
            this.passed = false;
        }
    }

    display(reefTop, reefBottom, reefTopFlipped, reefBottomFlipped) {
        push();
        noStroke();
        noFill();
        rect(this.pipeX, this.topY, this.width, this.height);
        if (floor(millis() / 1000) % 2 == 0) {
            image(reefTopFlipped, this.pipeX - 16, this.topY, this.width, this.height);
        } else {
            image(reefTop, this.pipeX - 16, this.topY, this.width, this.height);
        }
        rect(this.pipeX, this.bottomY, this.width, this.height);
        if (floor(millis() / 1000) % 2 == 0) {
            image(reefBottomFlipped, this.pipeX - 16, this.bottomY, this.width, this.height);
        } else {
            image(reefBottom, this.pipeX - 16, this.bottomY, this.width, this.height);
        }
        pop();
    }

    // reset pipe position
    reset() {
        this.pipeX = pipeX;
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

    for (let i = 0; i < numSquare; i++) {
        square.push(new Square(random(10, 50)));
    }
    
    for (let i = 0; i < numPipe; i++) {
        pipes.push(new Pipe(600, pipe1TopHeight, pipe1BottomHeight));
        pipes.push(new Pipe(1000, pipe2TopHeight, pipe2BottomHeight));
        pipes.push(new Pipe(1400, pipe3TopHeight, pipe3BottomHeight));
    }

// load fish image
    fish = await loadImage('assets/fish1.png');
    reefTop = await loadImage('assets/reef Top.png');
    reefBottom = await loadImage('assets/reef Bottom.png');
    reefBottomFlipped = await loadImage('assets/reef Bottom flipped.png');
    reefTopFlipped = await loadImage('assets/reef Top flipped.png');
        
// html text
instructions = createP('Use your index finger to navigate through the gates and avoid the squares!');
instructions.position(358, 690);

// ml set up
    handPose = await ml5.handPose({ flipped: true });

    video = createCapture(VIDEO, { flipped: true });
    video.size(1200, 600);
    video.hide();


    handPose.detectStart(video, gotHands);
}



function draw() {
// load menu screen
    if (menu) {
        background(0, 35, 102);
        fill(255);
        stroke(5);
        textAlign(CENTER, CENTER);
        textSize(80);
        text('game', width / 2, height / 2);
        textSize(20);
        text('Press Space To Start', width / 2, height / 2 + 75);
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
        fill(255);
        stroke(5);
        textAlign(CENTER, CENTER);
        textSize(80);
        text('Get Ready', width / 2, height / 2);
    

        // draw fish
        push();
        imageMode(CENTER);
        image(fish, fingerX, fingerY, 40, 40);
        pop();
        return;
    }

    //countdown
    if (countdown) {
        background(0, 35, 102);
        fill(255);
        stroke(5);
        textAlign(CENTER, CENTER);
        textSize(80);
        // countdown from 3
        countdownNumber = 3 - Math.floor((millis() - countdownStart) / 1000);
        text(countdownNumber, width / 2, height / 2);


        // draw fish
        push();
        imageMode(CENTER);
        image(fish, fingerX, fingerY, 40, 40);
        pop();

        // when reaching 0
        if (countdownNumber === 0) {
            countdown = false;
        }
        return;
    }

    background(0, 35, 102);
    //image(video, 0, 0, width, height);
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



        // draw fish character
        push();
        imageMode(CENTER);
        image(fish, fingerX, fingerY, 40, 40);
        pop();
        
        
        //detect character collision with squares
        for (let i = 0; i < square.length; i++) {

            let sq = square[i];

            let insideX = fingerX > sq.xpos - sq.diam / 2 && fingerX < sq.xpos + sq.diam / 2;
            let insideY = fingerY > sq.ypos - sq.diam / 2 && fingerY < sq.ypos + sq.diam / 2;

            if (insideX && insideY) {
                // collision
                gameOver = true;
                noLoop(); // stop the game loop on collision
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
                noLoop(); // stop the game loop on collision
            }
        }
        


        if (gameOver) {
            push();
            fill(255);
            stroke(5);
            textAlign(CENTER, CENTER);
            textSize(80);
            text('Game Over', width / 2, height / 2);
            textSize(20);
            text('Press space to restart', width / 2, height / 2 + 75);
            text('Press "m" to return to menu', width / 2, height / 2 + 100);
            pop();

        
        }

    }
   

    // new scoring
    for (let i = 0; i < pipes.length; i++) {
        if (!pipes[i].passed && fingerX > pipes[i].pipeX + 25) {
            score++;
            pipes[i].passed = true;
        }
    }


    // draw score
        push();
        fill('red');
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
    if (key === ' ' && gameOver) {
        gameOver = false;
        score = 0; // reset the score
        loop(); // restart
    }

    if (key === 'm' && gameOver) {
        menu = true;
        loop();
        //reset squares
        for (let i = 0; i < square.length; i++) {
            square[i].reset();
            pipes[i].reset();
        }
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
