let classifier;

let imageModelURL = "https://teachablemachine.withgoogle.com/models/L1InTSQ7D/";

let video;

let label = "model loading";

async function setup() {
    // load in the model
    classifier = await ml5.imageClassifier(imageModelURL);

    createCanvas(800, 600);

    video = createCapture(VIDEO, { flipped: true });
    video.size(800, 600);
    video.hide();

    //begin detection
    classifier.classifyStart(video, gotResult);

}

function draw() {
    image(video, 0, 0);
    fill(255);
    textSize(32);
    text(label, 10, 50);

    // change the filter based on classification result
    if (label === "Bass") {
        filter(GRAY);
    } else if (label === "Guitar") {
        filter(THRESHOLD);
    } else if (label === "Nothing") {
        // no filter
    }
}


function gotResult(results) {
    label = results[0].label;
}