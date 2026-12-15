import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {runInNewContext} from 'node:vm';

const script = readFileSync(new URL('../src/project-motion.js', import.meta.url), 'utf8');
function setup(allowed = true) {
    const handlers = new Map(), frames = new Map(), vars = new Map(), classes = new Set();
    let nextId = 0, change;
    const motion = {matches: allowed, addEventListener(event, listener) { change = listener; }};
    const scene = {
        addEventListener: (event, handler) => handlers.set(event, handler),
        getBoundingClientRect: () => ({left: 10, top: 20, width: 100, height: 100}),
        style: {setProperty: (key, value) => vars.set(key, value), removeProperty: key => vars.delete(key)},
        classList: {add: value => classes.add(value), remove: value => classes.delete(value)},
    };
    runInNewContext(script, {
        window: {matchMedia: () => motion},
        document: {querySelectorAll: () => [scene]},
        requestAnimationFrame(callback) { const id = ++nextId; frames.set(id, callback); return id; },
        cancelAnimationFrame: id => frames.delete(id),
    });
    return {
        emit: (event, payload) => handlers.get(event)(payload),
        animate() { for (const [id, frame] of frames) { frames.delete(id); frame(); } },
        changePreference(value) { motion.matches = value; change(); },
        frames, vars, classes,
    };
}

test('tilt is bounded, updates once per frame and resets on pointer leave', () => {
    const {emit, animate, frames, vars, classes} = setup();
    emit('pointermove', {pointerType: 'mouse', clientX: 15, clientY: 25});
    emit('pointermove', {pointerType: 'mouse', clientX: 220, clientY: 0});
    assert.equal(frames.size, 1);
    animate();
    assert.equal(vars.get('--depth-x'), '7.00deg');
    assert.equal(vars.get('--depth-y'), '9.00deg');
    assert.equal(classes.has('is-tracking'), true);
    emit('pointerleave');
    assert.equal(vars.size, 0);
    assert.equal(classes.has('is-tracking'), false);
});

test('touch is static and a motion preference change cancels pending animation', () => {
    const {emit, changePreference, frames, vars} = setup();
    emit('pointermove', {pointerType: 'touch', clientX: 50, clientY: 40});
    assert.equal(frames.size, 0);
    emit('pointermove', {pointerType: 'pen', clientX: 50, clientY: 40});
    assert.equal(frames.size, 1);
    changePreference(false);
    assert.equal(frames.size, 0);
    assert.equal(vars.size, 0);
    emit('pointermove', {pointerType: 'mouse', clientX: 50, clientY: 40});
    assert.equal(frames.size, 0);
});
