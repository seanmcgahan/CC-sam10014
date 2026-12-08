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

let passedPipe1 = false;
let passedPipe2 = false;
let passedPipe3 = false;

// class of squares (based code off example from class a few weeks ago, changed from circles to squares )
class Square {
    constructor(mySize) {
        this.diam = mySize;
        this.col = color(random(255), random(255), random(255));

        this.xpos = random(this.diam, width - this.diam);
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
        rect(this.xpos, this.ypos, this.diam);
    }
}

// have three different pipes come across screen at different heights
// I called these pipes at first but they are more like gates, was thinking of flappybird
function drawPipe() {
    push();
    noStroke();
    fill(255);
    rect(start, 0, 25, 300);
    rect(start, 500, 25, 500);
    pop();

    push();
    noStroke();
    fill(255);
    rect(start2, -200, 25, 300);
    rect(start2, 300, 25, 300);
    pop();

    push();
    noStroke();
    fill(255);
    rect(start3, -100, 25, 300);
    rect(start3, 400, 25, 300);
    pop();
}

async function setup() {
    createCanvas(1200, 600);

    for (let i = 0; i < numSquare; i++) {
        square.push(new Square(random(10, 50)));
    }
        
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
        background(100);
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
        background(100);
        fill(255);
        stroke(5);
        textAlign(CENTER, CENTER);
        textSize(80);
        text('Get Ready', width / 2, height / 2);
        // draw index
        push();
        noFill();
        colorMode(HSB);
        stroke(180, 100, 100)
        ellipse(fingerX, fingerY, 20, 20);
        pop();
        return;
    }

    //countdown
    if (countdown) {
        background(100);
        fill(255);
        stroke(5);
        textAlign(CENTER, CENTER);
        textSize(80);
        // countdown from 3
        countdownNumber = 3 - Math.floor((millis() - countdownStart) / 1000);
        text(countdownNumber, width / 2, height / 2);

        // draw index
        push();
        noFill();
        colorMode(HSB);
        stroke(180, 100, 100)
        ellipse(fingerX, fingerY, 20, 20);
        pop();

        // when reaching 0
        if (countdownNumber === 0) {
            countdown = false;
        }
        return;
    }

    background(100);
    //image(video, 0, 0, width, height);
    for (let i = 0; i < square.length; i++) {
        square[i].update();
        square[i].render();
    }


    drawPipe();
    start = start - speed;
    start2 = start2 - speed;
    start3 = start3 - speed;

    // reset position across screen
    if (start < -25) {
        start = width + 25;
        passedPipe1 = false; // reset passedPipe1 when pipe resets
    }

    if (start2 < -25) {
        start2 = width + 25;
        passedPipe2 = false; // reset passedPipe2 when pipe resets
    }

    if (start3 < -25) {
        start3 = width + 25;
        passedPipe3 = false; // reset passedPipe3 when pipe resets
    }

    if (hands.length > 0) {
        fingerX = map(hands[0].index_finger_tip.x, 100, 1100, 0, 1200);
        // fingerX = hands[0].index_finger_tip.x;
        fingerY = hands[0].index_finger_tip.y;


        // draw index finger
        push();
        noFill();
        colorMode(HSB);
        stroke(180, 100, 100)
        ellipse(fingerX, fingerY, 20, 20);
        pop();

        
        //detect character collision with pipe 1
        if (fingerX > start && fingerX < start + 25 && (fingerY < 300 || fingerY > height - 100))
            {
            // collision
            gameOver = true;
            noLoop(); // stop the game loop on collision
        }
        //detect character collision with pipe 2
        
        if (fingerX > start2 && fingerX < start2 + 25 && (fingerY < 100 || fingerY > 300))
            {
            // collision
            gameOver = true;
            noLoop(); // stop the game loop on collision
        }
        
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
     // scoring
        if (fingerX > start + 25 && !passedPipe1) {
            score++;
            passedPipe1 = true;
        }

        if (fingerX > start2 + 25 && !passedPipe2) {
            score++;
            passedPipe2 = true;
        }

        if (fingerX > start3 + 25 && !passedPipe3) {
            score++;
            passedPipe3 = true;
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
