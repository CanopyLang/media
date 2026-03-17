// Canopy Media FFI -- HTMLMediaElement, Media Session, PiP, Fullscreen bindings
//
// Imported in Media modules via:
//   foreign import javascript "external/media.js" as MediaFFI


// ============================================================================
// RESULT / OPTION CONSTRUCTORS
// ============================================================================

function _Media_ok(a) { return __canopy_debug ? { $: 'Ok', a: a } : { $: 0, a: a }; }
function _Media_err(a) { return __canopy_debug ? { $: 'Err', a: a } : { $: 1, a: a }; }
function _Media_just(a) { return __canopy_debug ? { $: 'Just', a: a } : { $: 0, a: a }; }
var _Media_nothing = __canopy_debug ? { $: 'Nothing' } : { $: 1 };


// ============================================================================
// LIST CONSTRUCTORS
// ============================================================================

var _Media_nil = __canopy_debug ? { $: '[]' } : { $: 0 };
function _Media_cons(a, b) { return __canopy_debug ? { $: '::', a: a, b: b } : { $: 1, a: a, b: b }; }


// ============================================================================
// ERROR CONSTRUCTORS
// ============================================================================

function _Media_aborted() { return __canopy_debug ? { $: 'Aborted' } : { $: 0 }; }
function _Media_network() { return __canopy_debug ? { $: 'Network' } : { $: 1 }; }
function _Media_decode() { return __canopy_debug ? { $: 'Decode' } : { $: 2 }; }
function _Media_sourceNotSupported() { return __canopy_debug ? { $: 'SourceNotSupported' } : { $: 3 }; }


// ============================================================================
// READY STATE CONSTRUCTORS
// ============================================================================

function _Media_readyState(n) {
	if (__canopy_debug) {
		switch (n) {
			case 0: return { $: 'HaveNothing' };
			case 1: return { $: 'HaveMetadata' };
			case 2: return { $: 'HaveCurrentData' };
			case 3: return { $: 'HaveFutureData' };
			default: return { $: 'HaveEnoughData' };
		}
	} else {
		return { $: Math.min(n, 4) };
	}
}


// ============================================================================
// NETWORK STATE CONSTRUCTORS
// ============================================================================

function _Media_networkState(n) {
	if (__canopy_debug) {
		switch (n) {
			case 0: return { $: 'NetworkEmpty' };
			case 1: return { $: 'NetworkIdle' };
			case 2: return { $: 'NetworkLoading' };
			default: return { $: 'NetworkNoSource' };
		}
	} else {
		return { $: Math.min(n, 3) };
	}
}


// ============================================================================
// ERROR FROM CODE
// ============================================================================

function _Media_errorFromCode(code) {
	switch (code) {
		case 1: return _Media_aborted();
		case 2: return _Media_network();
		case 3: return _Media_decode();
		default: return _Media_sourceNotSupported();
	}
}


// ============================================================================
// ELEMENT LOOKUP
// ============================================================================

function _Media_findElement(id) {
	var el = document.getElementById(id);
	if (!el) { return null; }
	if (typeof el.play !== 'function') { return null; }
	return el;
}


// ============================================================================
// STATE SNAPSHOT
// ============================================================================

function _Media_getBuffered(el) {
	var result = _Media_nil;
	for (var i = el.buffered.length - 1; i >= 0; i--) {
		result = _Media_cons(
			{ start: el.buffered.start(i), end: el.buffered.end(i) },
			result
		);
	}
	return result;
}

function _Media_stateSnapshot(el) {
	return {
		currentTime: el.currentTime || 0,
		duration: isNaN(el.duration) ? 0 : el.duration,
		paused: !!el.paused,
		ended: !!el.ended,
		volume: el.volume,
		muted: !!el.muted,
		playbackRate: el.playbackRate,
		buffered: _Media_getBuffered(el),
		readyState: _Media_readyState(el.readyState),
		networkState: _Media_networkState(el.networkState),
		seeking: !!el.seeking,
		loop: !!el.loop
	};
}


// ============================================================================
// PLAYBACK COMMANDS (Tasks)
// ============================================================================

/**
 * Play a media element. Returns a Task that can fail with an Error.
 * @canopy-type String -> a
 * @name play
 */
function play(id)
{
	return _Scheduler_binding(function(callback)
	{
		var el = _Media_findElement(id);
		if (!el) {
			callback(_Scheduler_fail(_Media_sourceNotSupported()));
			return;
		}
		var promise = el.play();
		if (promise && typeof promise.then === 'function') {
			promise.then(
				function() { callback(_Scheduler_succeed(_Utils_Tuple0)); },
				function() { callback(_Scheduler_fail(_Media_aborted())); }
			);
		} else {
			callback(_Scheduler_succeed(_Utils_Tuple0));
		}
	});
}


/**
 * Pause a media element as a fire-and-forget Cmd.
 * @canopy-type a -> String -> b
 * @name pauseCmd
 */
var pauseCmd = F2(function(taskPerform, id)
{
	return A2(taskPerform, _Basics_never, _Scheduler_binding(function(callback)
	{
		var el = _Media_findElement(id);
		if (el) { el.pause(); }
		callback(_Scheduler_succeed(_Utils_Tuple0));
	}));
});


/**
 * Seek to a specific time as a fire-and-forget Cmd.
 * @canopy-type a -> String -> Float -> b
 * @name seekCmd
 */
var seekCmd = F3(function(taskPerform, id, time)
{
	return A2(taskPerform, _Basics_never, _Scheduler_binding(function(callback)
	{
		var el = _Media_findElement(id);
		if (el) { el.currentTime = time; }
		callback(_Scheduler_succeed(_Utils_Tuple0));
	}));
});


/**
 * Set volume as a fire-and-forget Cmd.
 * @canopy-type a -> String -> Float -> b
 * @name setVolumeCmd
 */
var setVolumeCmd = F3(function(taskPerform, id, vol)
{
	return A2(taskPerform, _Basics_never, _Scheduler_binding(function(callback)
	{
		var el = _Media_findElement(id);
		if (el) { el.volume = Math.max(0, Math.min(1, vol)); }
		callback(_Scheduler_succeed(_Utils_Tuple0));
	}));
});


/**
 * Set playback rate as a fire-and-forget Cmd.
 * @canopy-type a -> String -> Float -> b
 * @name setPlaybackRateCmd
 */
var setPlaybackRateCmd = F3(function(taskPerform, id, rate)
{
	return A2(taskPerform, _Basics_never, _Scheduler_binding(function(callback)
	{
		var el = _Media_findElement(id);
		if (el) { el.playbackRate = rate; }
		callback(_Scheduler_succeed(_Utils_Tuple0));
	}));
});


/**
 * Set muted state as a fire-and-forget Cmd.
 * @canopy-type a -> String -> Bool -> b
 * @name setMutedCmd
 */
var setMutedCmd = F3(function(taskPerform, id, muted)
{
	return A2(taskPerform, _Basics_never, _Scheduler_binding(function(callback)
	{
		var el = _Media_findElement(id);
		if (el) { el.muted = muted; }
		callback(_Scheduler_succeed(_Utils_Tuple0));
	}));
});


/**
 * Set loop state as a fire-and-forget Cmd.
 * @canopy-type a -> String -> Bool -> b
 * @name setLoopCmd
 */
var setLoopCmd = F3(function(taskPerform, id, loop)
{
	return A2(taskPerform, _Basics_never, _Scheduler_binding(function(callback)
	{
		var el = _Media_findElement(id);
		if (el) { el.loop = loop; }
		callback(_Scheduler_succeed(_Utils_Tuple0));
	}));
});


/**
 * Reload media source as a fire-and-forget Cmd.
 * @canopy-type a -> String -> b
 * @name loadCmd
 */
var loadCmd = F2(function(taskPerform, id)
{
	return A2(taskPerform, _Basics_never, _Scheduler_binding(function(callback)
	{
		var el = _Media_findElement(id);
		if (el) { el.load(); }
		callback(_Scheduler_succeed(_Utils_Tuple0));
	}));
});


/**
 * Get the current media state as a Task that can fail.
 * @canopy-type String -> a
 * @name getState
 */
function getState(id)
{
	return _Scheduler_binding(function(callback)
	{
		var el = _Media_findElement(id);
		if (!el) {
			callback(_Scheduler_fail(_Media_sourceNotSupported()));
			return;
		}
		callback(_Scheduler_succeed(_Media_stateSnapshot(el)));
	});
}


// ============================================================================
// FULLSCREEN
// ============================================================================

/**
 * Request fullscreen as a fire-and-forget Cmd.
 * @canopy-type a -> String -> b
 * @name requestFullscreenCmd
 */
var requestFullscreenCmd = F2(function(taskPerform, id)
{
	return A2(taskPerform, _Basics_never, _Scheduler_binding(function(callback)
	{
		var el = document.getElementById(id);
		if (el) {
			var req = el.requestFullscreen || el.webkitRequestFullscreen || el.mozRequestFullScreen;
			if (req) { req.call(el); }
		}
		callback(_Scheduler_succeed(_Utils_Tuple0));
	}));
});


/**
 * Exit fullscreen as a fire-and-forget Cmd.
 * @canopy-type a -> b
 * @name exitFullscreenCmd
 */
function exitFullscreenCmd(taskPerform)
{
	return A2(taskPerform, _Basics_never, _Scheduler_binding(function(callback)
	{
		var exit = document.exitFullscreen || document.webkitExitFullscreen || document.mozCancelFullScreen;
		if (exit && document.fullscreenElement) {
			exit.call(document);
		}
		callback(_Scheduler_succeed(_Utils_Tuple0));
	}));
}


/**
 * Check if fullscreen is active as a Task.
 * @canopy-type () -> a
 * @name isFullscreen
 */
function isFullscreen(_v)
{
	return _Scheduler_binding(function(callback)
	{
		callback(_Scheduler_succeed(!!document.fullscreenElement));
	});
}


// ============================================================================
// PICTURE-IN-PICTURE
// ============================================================================

/**
 * Enter Picture-in-Picture mode as a Task that can fail.
 * @canopy-type String -> a
 * @name enterPictureInPicture
 */
function enterPictureInPicture(id)
{
	return _Scheduler_binding(function(callback)
	{
		var el = _Media_findElement(id);
		if (!el || typeof el.requestPictureInPicture !== 'function') {
			callback(_Scheduler_fail(_Media_sourceNotSupported()));
			return;
		}
		el.requestPictureInPicture().then(
			function() { callback(_Scheduler_succeed(_Utils_Tuple0)); },
			function() { callback(_Scheduler_fail(_Media_sourceNotSupported())); }
		);
	});
}


/**
 * Exit Picture-in-Picture mode as a Task that can fail.
 * @canopy-type () -> a
 * @name exitPictureInPicture
 */
function exitPictureInPicture(_v)
{
	return _Scheduler_binding(function(callback)
	{
		if (document.pictureInPictureElement && typeof document.exitPictureInPicture === 'function') {
			document.exitPictureInPicture().then(
				function() { callback(_Scheduler_succeed(_Utils_Tuple0)); },
				function() { callback(_Scheduler_fail(_Media_sourceNotSupported())); }
			);
		} else {
			callback(_Scheduler_succeed(_Utils_Tuple0));
		}
	});
}


/**
 * Check if PiP is supported.
 * @canopy-type () -> a
 * @name isPictureInPictureSupported
 */
function isPictureInPictureSupported(_v)
{
	return _Scheduler_binding(function(callback)
	{
		callback(_Scheduler_succeed(!!document.pictureInPictureEnabled));
	});
}


// ============================================================================
// TEXT TRACK MANAGEMENT
// ============================================================================

/**
 * Add a text track to a media element.
 * @canopy-type String -> String -> String -> String -> a
 * @name addTrack
 */
var addTrack = F4(function(id, kind, label, language)
{
	return _Scheduler_binding(function(callback)
	{
		var el = _Media_findElement(id);
		if (!el) {
			callback(_Scheduler_fail(_Media_sourceNotSupported()));
			return;
		}
		el.addTextTrack(kind, label, language);
		var idx = el.textTracks.length - 1;
		callback(_Scheduler_succeed(__canopy_debug ? { $: 'TrackIndex', a: idx } : { $: 0, a: idx }));
	});
});


/**
 * Add a cue to a text track as a fire-and-forget Cmd.
 * @canopy-type a -> String -> Int -> Float -> Float -> String -> b
 * @name addCueCmd
 */
var addCueCmd = F6(function(taskPerform, id, trackIdx, startTime, endTime, text)
{
	return A2(taskPerform, _Basics_never, _Scheduler_binding(function(callback)
	{
		var el = _Media_findElement(id);
		if (el && el.textTracks && el.textTracks[trackIdx]) {
			try {
				var cue = new VTTCue(startTime, endTime, text);
				el.textTracks[trackIdx].addCue(cue);
			} catch(e) {}
		}
		callback(_Scheduler_succeed(_Utils_Tuple0));
	}));
});


/**
 * Remove a cue from a text track as a fire-and-forget Cmd.
 * @canopy-type a -> String -> Int -> Int -> b
 * @name removeCueCmd
 */
var removeCueCmd = F4(function(taskPerform, id, trackIdx, cueIdx)
{
	return A2(taskPerform, _Basics_never, _Scheduler_binding(function(callback)
	{
		var el = _Media_findElement(id);
		if (el && el.textTracks && el.textTracks[trackIdx]) {
			var track = el.textTracks[trackIdx];
			if (track.cues && track.cues[cueIdx]) {
				try { track.removeCue(track.cues[cueIdx]); } catch(e) {}
			}
		}
		callback(_Scheduler_succeed(_Utils_Tuple0));
	}));
});


/**
 * Set the display mode of a text track as a fire-and-forget Cmd.
 * @canopy-type a -> String -> Int -> String -> b
 * @name setTrackModeCmd
 */
var setTrackModeCmd = F4(function(taskPerform, id, trackIdx, mode)
{
	return A2(taskPerform, _Basics_never, _Scheduler_binding(function(callback)
	{
		var el = _Media_findElement(id);
		if (el && el.textTracks && el.textTracks[trackIdx]) {
			el.textTracks[trackIdx].mode = mode;
		}
		callback(_Scheduler_succeed(_Utils_Tuple0));
	}));
});


/**
 * Get the number of text tracks as a Task.
 * @canopy-type String -> a
 * @name getTrackCount
 */
function getTrackCount(id)
{
	return _Scheduler_binding(function(callback)
	{
		var el = _Media_findElement(id);
		if (!el) {
			callback(_Scheduler_fail(_Media_sourceNotSupported()));
			return;
		}
		callback(_Scheduler_succeed(el.textTracks ? el.textTracks.length : 0));
	});
}


// ============================================================================
// MEDIA SESSION
// ============================================================================

/**
 * Set media session metadata as a fire-and-forget Cmd.
 * @canopy-type a -> String -> String -> String -> b -> c
 * @name setMetadataCmd
 */
var setMetadataCmd = F5(function(taskPerform, title, artist, album, artworkList)
{
	return A2(taskPerform, _Basics_never, _Scheduler_binding(function(callback)
	{
		if (typeof navigator !== 'undefined' && navigator.mediaSession) {
			var artwork = [];
			var current = artworkList;
			while (current.$ !== (__canopy_debug ? '[]' : 0)) {
				artwork.push({ src: current.a.src, sizes: current.a.sizes, type: current.a.type_ });
				current = current.b;
			}
			try {
				navigator.mediaSession.metadata = new MediaMetadata({
					title: title,
					artist: artist,
					album: album,
					artwork: artwork
				});
			} catch(e) {}
		}
		callback(_Scheduler_succeed(_Utils_Tuple0));
	}));
});


/**
 * Clear media session metadata as a fire-and-forget Cmd.
 * @canopy-type a -> b
 * @name clearMetadataCmd
 */
function clearMetadataCmd(taskPerform)
{
	return A2(taskPerform, _Basics_never, _Scheduler_binding(function(callback)
	{
		if (typeof navigator !== 'undefined' && navigator.mediaSession) {
			navigator.mediaSession.metadata = null;
		}
		callback(_Scheduler_succeed(_Utils_Tuple0));
	}));
}


/**
 * Set playback state as a fire-and-forget Cmd.
 * @canopy-type a -> String -> b
 * @name setPlaybackStateCmd
 */
var setPlaybackStateCmd = F2(function(taskPerform, state)
{
	return A2(taskPerform, _Basics_never, _Scheduler_binding(function(callback)
	{
		if (typeof navigator !== 'undefined' && navigator.mediaSession) {
			navigator.mediaSession.playbackState = state;
		}
		callback(_Scheduler_succeed(_Utils_Tuple0));
	}));
});


/**
 * Set position state as a fire-and-forget Cmd.
 * @canopy-type a -> Float -> Float -> Float -> b
 * @name setPositionStateCmd
 */
var setPositionStateCmd = F4(function(taskPerform, duration, playbackRate, position)
{
	return A2(taskPerform, _Basics_never, _Scheduler_binding(function(callback)
	{
		if (typeof navigator !== 'undefined' && navigator.mediaSession) {
			try {
				navigator.mediaSession.setPositionState({
					duration: duration,
					playbackRate: playbackRate,
					position: position
				});
			} catch(e) {}
		}
		callback(_Scheduler_succeed(_Utils_Tuple0));
	}));
});


// ============================================================================
// STRING CONVERTERS FOR ENUM TYPES
// ============================================================================

/**
 * Convert a TrackKind to its string representation.
 * @canopy-type a -> String
 * @name trackKindToString
 */
function trackKindToString(kind) {
	if (__canopy_debug) {
		switch (kind.$) {
			case 'Subtitles': return 'subtitles';
			case 'Captions': return 'captions';
			case 'Descriptions': return 'descriptions';
			case 'Chapters': return 'chapters';
			default: return 'metadata';
		}
	} else {
		switch (kind.$) {
			case 0: return 'subtitles';
			case 1: return 'captions';
			case 2: return 'descriptions';
			case 3: return 'chapters';
			default: return 'metadata';
		}
	}
	return 'metadata';
}


/**
 * Convert a TrackMode to its string representation.
 * @canopy-type a -> String
 * @name trackModeToString
 */
function trackModeToString(mode) {
	if (__canopy_debug) {
		switch (mode.$) {
			case 'Disabled': return 'disabled';
			case 'Hidden': return 'hidden';
			default: return 'showing';
		}
	} else {
		switch (mode.$) {
			case 0: return 'disabled';
			case 1: return 'hidden';
			default: return 'showing';
		}
	}
	return 'showing';
}


/**
 * Convert a PlaybackState to its string representation.
 * @canopy-type a -> String
 * @name playbackStateToString
 */
function playbackStateToString(state) {
	if (__canopy_debug) {
		switch (state.$) {
			case 'Playing': return 'playing';
			case 'Paused': return 'paused';
			default: return 'none';
		}
	} else {
		switch (state.$) {
			case 0: return 'playing';
			case 1: return 'paused';
			default: return 'none';
		}
	}
	return 'none';
}


// ============================================================================
// PLAY CMD (fire-and-forget, ignores errors)
// ============================================================================

/**
 * Play a media element as a fire-and-forget Cmd, ignoring autoplay failures.
 * @canopy-type a -> String -> b
 * @name playCmdFn
 */
var playCmdFn = F2(function(taskPerform, id)
{
	return A2(taskPerform, _Basics_never, _Scheduler_binding(function(callback)
	{
		var el = _Media_findElement(id);
		if (el) {
			var promise = el.play();
			if (promise && typeof promise.then === 'function') {
				promise.then(
					function() { callback(_Scheduler_succeed(_Utils_Tuple0)); },
					function() { callback(_Scheduler_succeed(_Utils_Tuple0)); }
				);
			} else {
				callback(_Scheduler_succeed(_Utils_Tuple0));
			}
		} else {
			callback(_Scheduler_succeed(_Utils_Tuple0));
		}
	}));
});
