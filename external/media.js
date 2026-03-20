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
function _Media_elementNotFound() { return __canopy_debug ? { $: 'ElementNotFound' } : { $: 4 }; }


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
// TIME RANGES HELPER
// ============================================================================

function _Media_getTimeRanges(ranges) {
	var result = _Media_nil;
	for (var i = ranges.length - 1; i >= 0; i--) {
		result = _Media_cons(
			{ start: ranges.start(i), end: ranges.end(i) },
			result
		);
	}
	return result;
}


// ============================================================================
// STATE SNAPSHOT
// ============================================================================

function _Media_stateSnapshot(el) {
	return {
		currentTime: el.currentTime || 0,
		duration: isNaN(el.duration) ? 0 : el.duration,
		paused: !!el.paused,
		ended: !!el.ended,
		volume: el.volume,
		muted: !!el.muted,
		playbackRate: el.playbackRate,
		defaultPlaybackRate: el.defaultPlaybackRate,
		buffered: _Media_getTimeRanges(el.buffered),
		seekable: _Media_getTimeRanges(el.seekable),
		played: _Media_getTimeRanges(el.played),
		readyState: _Media_readyState(el.readyState),
		networkState: _Media_networkState(el.networkState),
		seeking: !!el.seeking,
		loop: !!el.loop,
		currentSrc: el.currentSrc || ''
	};
}


// ============================================================================
// PLAYBACK COMMANDS (Tasks)
// ============================================================================

/**
 * Play a media element. Returns a Task that can fail with an Error.
 * NotAllowedError (autoplay policy) maps to Aborted; other rejections to Network.
 * @canopy-type String -> a
 * @name play
 */
function play(id)
{
	return _Scheduler_binding(function(callback)
	{
		var el = _Media_findElement(id);
		if (!el) {
			callback(_Scheduler_fail(_Media_elementNotFound()));
			return;
		}
		var promise = el.play();
		if (promise && typeof promise.then === 'function') {
			promise.then(
				function() { callback(_Scheduler_succeed(_Utils_Tuple0)); },
				function(err) { callback(_Scheduler_fail(err && err.name === 'NotAllowedError' ? _Media_aborted() : _Media_network())); }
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
 * Set default playback rate as a fire-and-forget Cmd.
 * The default playback rate persists across load() calls.
 * @canopy-type a -> String -> Float -> b
 * @name setDefaultPlaybackRateCmd
 */
var setDefaultPlaybackRateCmd = F3(function(taskPerform, id, rate)
{
	return A2(taskPerform, _Basics_never, _Scheduler_binding(function(callback)
	{
		var el = _Media_findElement(id);
		if (el) { el.defaultPlaybackRate = rate; }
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
			callback(_Scheduler_fail(_Media_elementNotFound()));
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
 * Convert a NavigationUI enum to its string value for the fullscreen options object.
 */
function _Media_navigationUIToString(navUI) {
	if (__canopy_debug) {
		switch (navUI.$) {
			case 'ShowNavigation': return 'show';
			case 'HideNavigation': return 'hide';
			default: return 'auto';
		}
	} else {
		switch (navUI.$) {
			case 0: return 'show';
			case 1: return 'hide';
			default: return 'auto';
		}
	}
	return 'auto';
}


/**
 * Request fullscreen with navigationUI option as a fire-and-forget Cmd.
 * @canopy-type a -> String -> b -> c
 * @name requestFullscreenWithCmd
 */
var requestFullscreenWithCmd = F3(function(taskPerform, id, navUI)
{
	return A2(taskPerform, _Basics_never, _Scheduler_binding(function(callback)
	{
		var el = document.getElementById(id);
		if (el) {
			var navUIStr = _Media_navigationUIToString(navUI);
			var req = el.requestFullscreen || el.webkitRequestFullscreen || el.mozRequestFullScreen;
			if (req) {
				try { req.call(el, { navigationUI: navUIStr }); } catch(e) { req.call(el); }
			}
		}
		callback(_Scheduler_succeed(_Utils_Tuple0));
	}));
});


/**
 * Exit fullscreen as a fire-and-forget Cmd.
 * Checks both the standard fullscreenElement and webkitFullscreenElement for Safari < 16.4.
 * @canopy-type a -> b
 * @name exitFullscreenCmd
 */
function exitFullscreenCmd(taskPerform)
{
	return A2(taskPerform, _Basics_never, _Scheduler_binding(function(callback)
	{
		var isFs = document.fullscreenElement || document.webkitFullscreenElement;
		if (isFs) {
			var exit = document.exitFullscreen || document.webkitExitFullscreen || document.mozCancelFullScreen;
			if (exit) { exit.call(document); }
		}
		callback(_Scheduler_succeed(_Utils_Tuple0));
	}));
}


/**
 * Check if fullscreen is active as a Task.
 * Checks both the standard fullscreenElement and webkitFullscreenElement for Safari < 16.4.
 * @canopy-type () -> a
 * @name isFullscreen
 */
function isFullscreen(_v)
{
	return _Scheduler_binding(function(callback)
	{
		callback(_Scheduler_succeed(!!(document.fullscreenElement || document.webkitFullscreenElement)));
	});
}


/**
 * Check if fullscreen is available in the current browsing context.
 * Reads document.fullscreenEnabled (false on pages with restrictive Permissions Policy).
 * @canopy-type () -> a
 * @name isFullscreenAvailableTask
 */
function isFullscreenAvailableTask(_v)
{
	return _Scheduler_binding(function(callback)
	{
		callback(_Scheduler_succeed(!!document.fullscreenEnabled));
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
		if (!el) {
			callback(_Scheduler_fail(_Media_elementNotFound()));
			return;
		}
		if (typeof el.requestPictureInPicture !== 'function') {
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
			callback(_Scheduler_fail(_Media_elementNotFound()));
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
			callback(_Scheduler_fail(_Media_elementNotFound()));
			return;
		}
		callback(_Scheduler_succeed(el.textTracks ? el.textTracks.length : 0));
	});
}


/**
 * Convert a track kind string from the DOM to the TrackKind enum constructor.
 */
function _Media_trackKindFromString(s) {
	if (__canopy_debug) {
		switch (s) {
			case 'subtitles':    return { $: 'Subtitles' };
			case 'captions':     return { $: 'Captions' };
			case 'descriptions': return { $: 'Descriptions' };
			case 'chapters':     return { $: 'Chapters' };
			default:             return { $: 'Metadata' };
		}
	} else {
		switch (s) {
			case 'subtitles':    return { $: 0 };
			case 'captions':     return { $: 1 };
			case 'descriptions': return { $: 2 };
			case 'chapters':     return { $: 3 };
			default:             return { $: 4 };
		}
	}
	return __canopy_debug ? { $: 'Metadata' } : { $: 4 };
}


/**
 * Convert a track mode string from the DOM to the TrackMode enum constructor.
 */
function _Media_trackModeFromString(s) {
	if (__canopy_debug) {
		switch (s) {
			case 'disabled': return { $: 'Disabled' };
			case 'hidden':   return { $: 'Hidden' };
			default:         return { $: 'Showing' };
		}
	} else {
		switch (s) {
			case 'disabled': return { $: 0 };
			case 'hidden':   return { $: 1 };
			default:         return { $: 2 };
		}
	}
	return __canopy_debug ? { $: 'Showing' } : { $: 2 };
}


/**
 * List all text tracks on a media element with metadata.
 * @canopy-type String -> a
 * @name listTracksTask
 */
function listTracksTask(id)
{
	return _Scheduler_binding(function(callback)
	{
		var el = _Media_findElement(id);
		if (!el) {
			callback(_Scheduler_fail(_Media_elementNotFound()));
			return;
		}
		var tracks = el.textTracks;
		var result = _Media_nil;
		for (var i = tracks.length - 1; i >= 0; i--) {
			var t = tracks[i];
			var info = {
				index: __canopy_debug ? { $: 'TrackIndex', a: i } : { $: 0, a: i },
				kind: _Media_trackKindFromString(t.kind),
				label: t.label || '',
				language: t.language || '',
				mode: _Media_trackModeFromString(t.mode)
			};
			result = _Media_cons(info, result);
		}
		callback(_Scheduler_succeed(result));
	});
}


/**
 * Get the currently active cues for a text track.
 * @canopy-type String -> Int -> a
 * @name getActiveCuesTask
 */
var getActiveCuesTask = F2(function(id, trackIdx)
{
	return _Scheduler_binding(function(callback)
	{
		var el = _Media_findElement(id);
		if (!el) {
			callback(_Scheduler_fail(_Media_elementNotFound()));
			return;
		}
		if (!el.textTracks || !el.textTracks[trackIdx]) {
			callback(_Scheduler_fail(_Media_elementNotFound()));
			return;
		}
		var activeCues = el.textTracks[trackIdx].activeCues;
		var result = _Media_nil;
		if (activeCues) {
			for (var i = activeCues.length - 1; i >= 0; i--) {
				var cue = activeCues[i];
				result = _Media_cons(
					{ startTime: cue.startTime, endTime: cue.endTime, text: cue.text || '' },
					result
				);
			}
		}
		callback(_Scheduler_succeed(result));
	});
});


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
 * Clamps position to [0, duration] to satisfy the W3C spec requirement that
 * position must not exceed duration (otherwise setPositionState throws TypeError).
 * @canopy-type a -> Float -> Float -> Float -> b
 * @name setPositionStateCmd
 */
var setPositionStateCmd = F4(function(taskPerform, duration, playbackRate, position)
{
	return A2(taskPerform, _Basics_never, _Scheduler_binding(function(callback)
	{
		if (typeof navigator !== 'undefined' && navigator.mediaSession) {
			var clampedPosition = Math.min(position, duration);
			try {
				navigator.mediaSession.setPositionState({
					duration: duration,
					playbackRate: playbackRate,
					position: clampedPosition
				});
			} catch(e) {}
		}
		callback(_Scheduler_succeed(_Utils_Tuple0));
	}));
});


// ============================================================================
// MEDIA SESSION ACTION HANDLERS
// ============================================================================

// Module-level registry: maps action name -> { perform, msg } or { perform, toMsg }
var _Media_actionHandlers = {};


/**
 * Register a handler for an OS media action. When the action fires, the msg
 * is dispatched via taskPerform. Overwrites any previous handler for the
 * same action name.
 * @canopy-type a -> String -> b -> c
 * @name setActionHandlerCmd
 */
var setActionHandlerCmd = F3(function(taskPerform, actionName, msg)
{
	return A2(taskPerform, _Basics_never, _Scheduler_binding(function(callback)
	{
		if (typeof navigator !== 'undefined' && navigator.mediaSession) {
			_Media_actionHandlers[actionName] = { perform: taskPerform, msg: msg };
			navigator.mediaSession.setActionHandler(actionName, function() {
				var entry = _Media_actionHandlers[actionName];
				if (entry) {
					A2(entry.perform, _Basics_identity, _Scheduler_succeed(entry.msg));
				}
			});
		}
		callback(_Scheduler_succeed(_Utils_Tuple0));
	}));
});


/**
 * Deregister a previously set action handler.
 * @canopy-type a -> String -> b
 * @name clearActionHandlerCmd
 */
var clearActionHandlerCmd = F2(function(taskPerform, actionName)
{
	return A2(taskPerform, _Basics_never, _Scheduler_binding(function(callback)
	{
		if (typeof navigator !== 'undefined' && navigator.mediaSession) {
			delete _Media_actionHandlers[actionName];
			try { navigator.mediaSession.setActionHandler(actionName, null); } catch(e) {}
		}
		callback(_Scheduler_succeed(_Utils_Tuple0));
	}));
});


/**
 * Register a typed seekbackward handler. The OS provides seekOffset (seconds).
 * Defaults to 10.0 if the OS does not specify an offset.
 * @canopy-type a -> b -> c
 * @name setSeekBackwardHandlerCmd
 */
var setSeekBackwardHandlerCmd = F2(function(taskPerform, toMsg)
{
	return A2(taskPerform, _Basics_never, _Scheduler_binding(function(callback)
	{
		if (typeof navigator !== 'undefined' && navigator.mediaSession) {
			_Media_actionHandlers['seekbackward'] = { perform: taskPerform, toMsg: toMsg };
			navigator.mediaSession.setActionHandler('seekbackward', function(details) {
				var entry = _Media_actionHandlers['seekbackward'];
				if (entry) {
					var offset = (details && details.seekOffset != null) ? details.seekOffset : 10.0;
					A2(entry.perform, _Basics_identity, _Scheduler_succeed(A1(entry.toMsg, offset)));
				}
			});
		}
		callback(_Scheduler_succeed(_Utils_Tuple0));
	}));
});


/**
 * Register a typed seekforward handler. The OS provides seekOffset (seconds).
 * Defaults to 10.0 if the OS does not specify an offset.
 * @canopy-type a -> b -> c
 * @name setSeekForwardHandlerCmd
 */
var setSeekForwardHandlerCmd = F2(function(taskPerform, toMsg)
{
	return A2(taskPerform, _Basics_never, _Scheduler_binding(function(callback)
	{
		if (typeof navigator !== 'undefined' && navigator.mediaSession) {
			_Media_actionHandlers['seekforward'] = { perform: taskPerform, toMsg: toMsg };
			navigator.mediaSession.setActionHandler('seekforward', function(details) {
				var entry = _Media_actionHandlers['seekforward'];
				if (entry) {
					var offset = (details && details.seekOffset != null) ? details.seekOffset : 10.0;
					A2(entry.perform, _Basics_identity, _Scheduler_succeed(A1(entry.toMsg, offset)));
				}
			});
		}
		callback(_Scheduler_succeed(_Utils_Tuple0));
	}));
});


/**
 * Register a typed seekto handler. The OS provides seekTime and fastSeek flag.
 * fastSeek indicates the OS prefers an imprecise but fast seek (e.g. scrubbing).
 * @canopy-type a -> b -> c
 * @name setSeekToHandlerCmd
 */
var setSeekToHandlerCmd = F2(function(taskPerform, toMsg)
{
	return A2(taskPerform, _Basics_never, _Scheduler_binding(function(callback)
	{
		if (typeof navigator !== 'undefined' && navigator.mediaSession) {
			_Media_actionHandlers['seekto'] = { perform: taskPerform, toMsg: toMsg };
			navigator.mediaSession.setActionHandler('seekto', function(details) {
				var entry = _Media_actionHandlers['seekto'];
				if (entry) {
					var seekTime = (details && details.seekTime != null) ? details.seekTime : 0.0;
					var fastSeek = !!(details && details.fastSeek);
					A2(entry.perform, _Basics_identity, _Scheduler_succeed(A2(entry.toMsg, seekTime, fastSeek)));
				}
			});
		}
		callback(_Scheduler_succeed(_Utils_Tuple0));
	}));
});


/**
 * Deregister the seekbackward handler.
 * @canopy-type a -> b
 * @name clearSeekBackwardHandlerCmd
 */
function clearSeekBackwardHandlerCmd(taskPerform)
{
	return A2(taskPerform, _Basics_never, _Scheduler_binding(function(callback)
	{
		if (typeof navigator !== 'undefined' && navigator.mediaSession) {
			delete _Media_actionHandlers['seekbackward'];
			try { navigator.mediaSession.setActionHandler('seekbackward', null); } catch(e) {}
		}
		callback(_Scheduler_succeed(_Utils_Tuple0));
	}));
}


/**
 * Deregister the seekforward handler.
 * @canopy-type a -> b
 * @name clearSeekForwardHandlerCmd
 */
function clearSeekForwardHandlerCmd(taskPerform)
{
	return A2(taskPerform, _Basics_never, _Scheduler_binding(function(callback)
	{
		if (typeof navigator !== 'undefined' && navigator.mediaSession) {
			delete _Media_actionHandlers['seekforward'];
			try { navigator.mediaSession.setActionHandler('seekforward', null); } catch(e) {}
		}
		callback(_Scheduler_succeed(_Utils_Tuple0));
	}));
}


/**
 * Deregister the seekto handler.
 * @canopy-type a -> b
 * @name clearSeekToHandlerCmd
 */
function clearSeekToHandlerCmd(taskPerform)
{
	return A2(taskPerform, _Basics_never, _Scheduler_binding(function(callback)
	{
		if (typeof navigator !== 'undefined' && navigator.mediaSession) {
			delete _Media_actionHandlers['seekto'];
			try { navigator.mediaSession.setActionHandler('seekto', null); } catch(e) {}
		}
		callback(_Scheduler_succeed(_Utils_Tuple0));
	}));
}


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


// ============================================================================
// MEDIA CAPABILITIES
// ============================================================================

/**
 * Convert a DecodingType enum to its Media Capabilities API string.
 */
function _Media_decodingTypeToString(t) {
	if (__canopy_debug) {
		switch (t.$) {
			case 'DecodingFile':        return 'file';
			case 'DecodingMediaSource': return 'media-source';
			default:                    return 'webrtc';
		}
	} else {
		switch (t.$) {
			case 0: return 'file';
			case 1: return 'media-source';
			default: return 'webrtc';
		}
	}
	return 'webrtc';
}


/**
 * Query canPlayType without requiring a live media element.
 * Creates a temporary <video> element to perform the check.
 * @canopy-type String -> a
 * @name canPlayTypeTask
 */
function canPlayTypeTask(mimeType)
{
	return _Scheduler_binding(function(callback)
	{
		var el = document.createElement('video');
		var result = el.canPlayType(mimeType);
		var canPlayResult;
		if (__canopy_debug) {
			if (result === '') {
				canPlayResult = { $: 'CannotPlay' };
			} else if (result === 'maybe') {
				canPlayResult = { $: 'MaybeCanPlay' };
			} else {
				canPlayResult = { $: 'ProbablyCanPlay' };
			}
		} else {
			if (result === '') {
				canPlayResult = { $: 0 };
			} else if (result === 'maybe') {
				canPlayResult = { $: 1 };
			} else {
				canPlayResult = { $: 2 };
			}
		}
		callback(_Scheduler_succeed(canPlayResult));
	});
}


/**
 * Query decoding capabilities via navigator.mediaCapabilities.decodingInfo().
 * Falls back to { supported: false, smooth: false, powerEfficient: false } if
 * the Media Capabilities API is unavailable.
 * @canopy-type a -> b
 * @name queryDecodingTask
 */
function queryDecodingTask(config)
{
	return _Scheduler_binding(function(callback)
	{
		var fallback = { supported: false, smooth: false, powerEfficient: false };
		if (typeof navigator === 'undefined' || !navigator.mediaCapabilities) {
			callback(_Scheduler_succeed(fallback));
			return;
		}
		var justTag = __canopy_debug ? 'Just' : 0;
		var mediaConfig = { type: _Media_decodingTypeToString(config.type_) };
		var videoMaybe = config.video;
		if (videoMaybe.$ === justTag) {
			var v = videoMaybe.a;
			mediaConfig.video = {
				contentType: v.contentType,
				width: v.width,
				height: v.height,
				bitrate: v.bitrate,
				framerate: v.framerate
			};
		}
		var audioMaybe = config.audio;
		if (audioMaybe.$ === justTag) {
			var a = audioMaybe.a;
			mediaConfig.audio = {
				contentType: a.contentType,
				channels: a.channels,
				bitrate: a.bitrate,
				samplerate: a.samplerate
			};
		}
		navigator.mediaCapabilities.decodingInfo(mediaConfig).then(
			function(info) {
				callback(_Scheduler_succeed({
					supported: !!info.supported,
					smooth: !!info.smooth,
					powerEfficient: !!info.powerEfficient
				}));
			},
			function() {
				callback(_Scheduler_succeed(fallback));
			}
		);
	});
}
