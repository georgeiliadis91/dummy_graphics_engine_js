const HEIGHT = 600;
const WIDTH = 600;

const BACKGROUND = 'black';
const FOREGROUND = 'green';

const FPS = 60;
const FRAME_TIME = 1_000/FPS;

const ctx = canvas.getContext("2d");

canvas.height = HEIGHT;
canvas.width= WIDTH;

let player_coordinates = {
    x: 0, y: 0, z: -1
};

let vector_arr = [
    {x: 0.25, y: 0.25, z: 0.25},
    {x: -0.25, y: 0.25, z: 0.25},
    {x: -0.25, y: -0.25, z: 0.25},
    {x: 0.25, y: -0.25, z: 0.25},

    {x: 0.25, y: 0.25, z: -0.25},
    {x: -0.25, y: 0.25, z: -0.25},
    {x: -0.25, y: -0.25, z: -0.25},
    {x: 0.25, y: -0.25, z: -0.25},
];

const connected_vector_points = [
    [0,1,2,3],
    [4,5,6,7],
    [0,4],
    [1,5],
    [2,6],
    [3,7]
];

function draw_bg(){
    ctx.fillStyle = BACKGROUND;
    ctx.fillRect(0 ,0, WIDTH, HEIGHT);
}

function convert_coordinates({x,y}){
    // -1..1 >> 0..2 >> 0..1 >> 0..w/h
    return {
        x: ((1+x)/2)*WIDTH,
        y: (1-(1+y)/2)*HEIGHT
    };
}

function project_vector_to_2d({x,y,z}){
    return {
        x: x/(z-player_coordinates.z),
        y: y/(z-player_coordinates.z),
    }
}

function draw_point({x,y}){
    const s = 4;
    const offset_coordinates = s/2;
    ctx.fillStyle = FOREGROUND;
    ctx.fillRect(x-offset_coordinates,y-offset_coordinates,s,s);
}

function draw_line(curr,prev){
    ctx.strokeStyle = FOREGROUND;
    ctx.beginPath();
    ctx.moveTo(curr.x, curr.y);
    ctx.lineTo(prev.x, prev.y);
    ctx.stroke();
}

function rotate_xz({x,y,z},angle){
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    return{
        x:x*c-z*s,
        y:y,
        z:z*c+x*s
    }
}

function draw_cube_connected_lines(vector_matrix, points_to_connect){
    for( const p of points_to_connect){
        for(let i = 0; i < p.length; i++){
            const indexA = p[i];
            const indexB = p[(i+1)%p.length];
            draw_line(vector_matrix[indexA],vector_matrix[indexB]);
        }
    }
}

function walk(straight,sideways){
    player_coordinates = { x: player_coordinates.x + sideways, y: player_coordinates.y, z: player_coordinates.z + straight}
}

function update_point_coordinates({x,y,z},{dx,dy,dz}){
    return {
        x: x-dx,
        y: y-dy,
        z: z-dz
    }
}

// CONTROL VARIABLES
let angle = 0;
let dz = 1;
const tick = 0.5/FPS;
const step = 0.1;

addEventListener("keypress", keypress);

function keypress(e){
    let is_rotate = false;
    const player_pos_shift = {
        dx: 0, dy:0, dz:0}
    switch (e.key) {
        case 'w':
            walk( 1*step, 0 );
            player_pos_shift.dz = step;
            break;
        case 's':
            walk( -1*step, 0 );
            player_pos_shift.dz = -1*step;
            break;
        case 'a':
            walk( 0, -1*step );
            player_pos_shift.dx = 1*step;
            break;
        case 'd':
            walk( 0, 1*step );
            player_pos_shift.dx = -1*step;
            break;
        case 'q':
            if(angle<0){
                angle = 0;
            }
            angle += Math.PI*tick % Math.PI;
            is_rotate = true;
            break;
        case 'e':
            if(angle>0){
                angle = 0;
            }
            angle -= Math.PI*tick % Math.PI;
            is_rotate = true;
            break;
    }

    for(let i = 0; i < vector_arr.length; i++){
        // Update coordinates based on the shifted player perspective
        vector_arr[i] = update_point_coordinates(vector_arr[i],player_pos_shift);

        if(is_rotate){
            vector_arr[i] = rotate_xz(vector_arr[i],angle);
        }
    }

    draw_scene();
}

function animate(){
    draw_bg();
    const converted_coordinates = [];
    for(const v of vector_arr){
        const new_v = convert_coordinates(project_vector_to_2d(rotate_xz(v,angle)));
        converted_coordinates.push(new_v);
        draw_point(new_v);
    }
    draw_cube_connected_lines(converted_coordinates, connected_vector_points);
    setTimeout(animate,FRAME_TIME);
}

// setTimeout(animate,FRAME_TIME);


function draw_scene(){
    draw_bg();
    const converted_coordinates = [];
    for(const v of vector_arr){
        const new_v = convert_coordinates(project_vector_to_2d(v, player_coordinates.z));
        converted_coordinates.push(new_v);
        // draw_point(new_v);
    }
    draw_cube_connected_lines(converted_coordinates, connected_vector_points);
}

draw_scene();




