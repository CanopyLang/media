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

function _Media_aborted()            { return __canopy_debug ? { $: 'Aborted' }            : { $: 0 }; }
function _Media_autoplayBlocked()    { return __canopy_debug ? { $: 'AutoplayBlocked' }    : { $: 1 }; }
function _Media_networkError()       { return __canopy_debug ? { $: 'NetworkError' }       : { $: 2 }; }
function _Media_decodeError()        { return __canopy_debug ? { $: 'DecodeError' }        : { $: 3 }; }
function _Media_sourceNotSupported() { return __canopy_debug ? { $: 'SourceNotSupported' } : { $: 4 }; }
function _Media_elementNotFound()    { return __canopy_debug ? { $: 'ElementNotFound' }    : { $: 5 }; }
function _Media_permissionDenied()   { return __canopy_debug ? { $: 'PermissionDenied' }   : { $: 6 }; }
function _Media_notSupported()       { return __canopy_debug ? { $: 'NotSupported' }       : { $: 7 }; }
function _Media_invalidArgument()    { return __canopy_debug ? { $: 'InvalidArgument' }    : { $: 8 }; }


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
		case 2: return _Media_networkError();
		case 3: return _Media_decodeError();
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
		currentSrc: el.currentSrc || '',
		videoWidth: el.videoWidth || 0,
		videoHeight: el.videoHeight || 0,
		defaultMuted: !!el.defaultMuted,
		error: el.error
			? _Media_just(_Media_errorFromCode(el.error.code))
			: _Media_nothing
	};
}


// ============================================================================
// PLAYBACK COMMANDS (Tasks)
// ============================================================================

/**
 * Play a media element. Returns a Task that can fail with an Error.
 * NotAllowedError maps to AutoplayBlocked; NotSupportedError to SourceNotSupported; others to NetworkError.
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
				function(err) {
				if (!err) { callback(_Scheduler_fail(_Media_networkError())); return; }
				if (err.name === 'NotAllowedError')  { callback(_Scheduler_fail(_Media_autoplayBlocked())); return; }
				if (err.name === 'NotSupportedError') { callback(_Scheduler_fail(_Media_sourceNotSupported())); return; }
				callback(_Scheduler_fail(_Media_networkError()));
			}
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
		if (el) { try { el.currentTime = time; } catch(e) {} }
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
				try {
					req.call(el, { navigationUI: navUIStr });
				} catch(e) {
					if (e instanceof TypeError) { req.call(el); }
				}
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
 * Returns the PictureInPictureWindow with width and height.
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
			callback(_Scheduler_fail(_Media_notSupported()));
			return;
		}
		el.requestPictureInPicture().then(
			function(pipWindow) {
				callback(_Scheduler_succeed({ width: pipWindow.width || 0, height: pipWindow.height || 0 }));
			},
			function(err) {
				if (err && (err.name === 'NotAllowedError' || err.name === 'InvalidStateError')) {
					callback(_Scheduler_fail(_Media_permissionDenied()));
				} else {
					callback(_Scheduler_fail(_Media_notSupported()));
				}
			}
		);
	});
}


/**
 * Return the MediaId of the element currently in Picture-in-Picture, or Nothing.
 * Reads document.pictureInPictureElement.id; returns Nothing if no id attribute.
 * @canopy-type () -> a
 * @name pictureInPictureElementTask
 */
function pictureInPictureElementTask(_v)
{
	return _Scheduler_binding(function(callback)
	{
		var el = document.pictureInPictureElement;
		if (!el || typeof el.id !== 'string' || !el.id) {
			callback(_Scheduler_succeed(_Media_nothing));
		} else {
			var mediaId = __canopy_debug ? { $: 'MediaId', a: el.id } : { $: 0, a: el.id };
			callback(_Scheduler_succeed(_Media_just(mediaId)));
		}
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
				function() { callback(_Scheduler_fail(_Media_notSupported())); }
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
 * Apply CueSettings fields to a VTTCue object when settings is Just.
 * settings is a Maybe CueSettings from Canopy.
 */
// Read a VTTCue's positioning properties back into a Canopy CueSettings record
// wrapped in Just. Always returns Just — callers see the live state of the cue.
function _Media_readCueSettings(cue) {
	// vertical (Maybe WritingDirection)
	var vertical;
	if (__canopy_debug) {
		if (cue.vertical === 'rl')      vertical = { $: 'Just', a: { $: 'VerticalGrowingRight' } };
		else if (cue.vertical === 'lr') vertical = { $: 'Just', a: { $: 'VerticalGrowingLeft' } };
		else                            vertical = { $: 'Just', a: { $: 'Horizontal' } };
	} else {
		if (cue.vertical === 'rl')      vertical = { $: 0, a: { $: 1 } };
		else if (cue.vertical === 'lr') vertical = { $: 0, a: { $: 2 } };
		else                            vertical = { $: 0, a: { $: 0 } };
	}
	// line (CueLine)
	var line;
	if (__canopy_debug) {
		line = (cue.line === 'auto') ? { $: 'LineAuto' } : { $: 'LineNumber', a: cue.line };
	} else {
		line = (cue.line === 'auto') ? { $: 0 } : { $: 1, a: cue.line };
	}
	// lineAlign (LineAlign)
	var lineAlign;
	if (__canopy_debug) {
		if (cue.lineAlign === 'center')      lineAlign = { $: 'LineCenter' };
		else if (cue.lineAlign === 'end')    lineAlign = { $: 'LineEnd' };
		else                                 lineAlign = { $: 'LineStart' };
	} else {
		if (cue.lineAlign === 'center')      lineAlign = { $: 1 };
		else if (cue.lineAlign === 'end')    lineAlign = { $: 2 };
		else                                 lineAlign = { $: 0 };
	}
	// position (Maybe Float)
	var position;
	if (__canopy_debug) {
		position = (cue.position === 'auto') ? { $: 'Nothing' } : { $: 'Just', a: cue.position };
	} else {
		position = (cue.position === 'auto') ? { $: 1 } : { $: 0, a: cue.position };
	}
	// positionAlign (PositionAlign)
	var positionAlign;
	if (__canopy_debug) {
		if (cue.positionAlign === 'line-left')       positionAlign = { $: 'PositionLineLeft' };
		else if (cue.positionAlign === 'center')     positionAlign = { $: 'PositionCenter' };
		else if (cue.positionAlign === 'line-right') positionAlign = { $: 'PositionLineRight' };
		else                                         positionAlign = { $: 'PositionAuto' };
	} else {
		if (cue.positionAlign === 'line-left')       positionAlign = { $: 1 };
		else if (cue.positionAlign === 'center')     positionAlign = { $: 2 };
		else if (cue.positionAlign === 'line-right') positionAlign = { $: 3 };
		else                                         positionAlign = { $: 0 };
	}
	// align (CueAlign)
	var align;
	if (__canopy_debug) {
		if (cue.align === 'center')      align = { $: 'AlignCenter' };
		else if (cue.align === 'end')    align = { $: 'AlignEnd' };
		else if (cue.align === 'left')   align = { $: 'AlignLeft' };
		else if (cue.align === 'right')  align = { $: 'AlignRight' };
		else                             align = { $: 'AlignStart' };
	} else {
		if (cue.align === 'center')      align = { $: 1 };
		else if (cue.align === 'end')    align = { $: 2 };
		else if (cue.align === 'left')   align = { $: 3 };
		else if (cue.align === 'right')  align = { $: 4 };
		else                             align = { $: 0 };
	}
	var s = {
		vertical:      vertical,
		snapToLines:   !!cue.snapToLines,
		line:          line,
		lineAlign:     lineAlign,
		position:      position,
		positionAlign: positionAlign,
		size:          (typeof cue.size === 'number') ? cue.size : 100,
		align:         align,
		pauseOnExit:   !!cue.pauseOnExit
	};
	return __canopy_debug ? { $: 'Just', a: s } : { $: 0, a: s };
}


function _Media_applyCueSettings(vttCue, settings) {
	var isJust = __canopy_debug ? (settings.$ === 'Just') : (settings.$ === 0);
	if (!isJust) { return; }
	var s = settings.a;
	// vertical (Maybe WritingDirection)
	var vertIsJust = __canopy_debug ? (s.vertical.$ === 'Just') : (s.vertical.$ === 0);
	if (vertIsJust) {
		var dir = s.vertical.a;
		if (__canopy_debug) {
			if (dir.$ === 'VerticalGrowingRight')      { vttCue.vertical = 'rl'; }
			else if (dir.$ === 'VerticalGrowingLeft')  { vttCue.vertical = 'lr'; }
			else                                       { vttCue.vertical = ''; }
		} else {
			if (dir.$ === 1)      { vttCue.vertical = 'rl'; }
			else if (dir.$ === 2) { vttCue.vertical = 'lr'; }
			else                  { vttCue.vertical = ''; }
		}
	}
	// snapToLines
	vttCue.snapToLines = !!s.snapToLines;
	// line (CueLine)
	var lineIsAuto = __canopy_debug ? (s.line.$ === 'LineAuto') : (s.line.$ === 0);
	if (lineIsAuto) {
		vttCue.line = 'auto';
	} else {
		vttCue.line = s.line.a;
	}
	// lineAlign (LineAlign)
	if (__canopy_debug) {
		switch (s.lineAlign.$) {
			case 'LineStart':  vttCue.lineAlign = 'start'; break;
			case 'LineCenter': vttCue.lineAlign = 'center'; break;
			default:           vttCue.lineAlign = 'end'; break;
		}
	} else {
		switch (s.lineAlign.$) {
			case 0: vttCue.lineAlign = 'start'; break;
			case 1: vttCue.lineAlign = 'center'; break;
			default: vttCue.lineAlign = 'end'; break;
		}
	}
	// position (Maybe Float)
	var posIsJust = __canopy_debug ? (s.position.$ === 'Just') : (s.position.$ === 0);
	if (posIsJust) {
		vttCue.position = s.position.a;
	} else {
		vttCue.position = 'auto';
	}
	// positionAlign (PositionAlign)
	if (__canopy_debug) {
		switch (s.positionAlign.$) {
			case 'PositionLineLeft':  vttCue.positionAlign = 'line-left'; break;
			case 'PositionCenter':    vttCue.positionAlign = 'center'; break;
			case 'PositionLineRight': vttCue.positionAlign = 'line-right'; break;
			default:                  vttCue.positionAlign = 'auto'; break;
		}
	} else {
		switch (s.positionAlign.$) {
			case 1: vttCue.positionAlign = 'line-left'; break;
			case 2: vttCue.positionAlign = 'center'; break;
			case 3: vttCue.positionAlign = 'line-right'; break;
			default: vttCue.positionAlign = 'auto'; break;
		}
	}
	// size
	vttCue.size = s.size;
	// align (CueAlign)
	if (__canopy_debug) {
		switch (s.align.$) {
			case 'AlignStart':  vttCue.align = 'start'; break;
			case 'AlignCenter': vttCue.align = 'center'; break;
			case 'AlignEnd':    vttCue.align = 'end'; break;
			case 'AlignLeft':   vttCue.align = 'left'; break;
			default:            vttCue.align = 'right'; break;
		}
	} else {
		switch (s.align.$) {
			case 0: vttCue.align = 'start'; break;
			case 1: vttCue.align = 'center'; break;
			case 2: vttCue.align = 'end'; break;
			case 3: vttCue.align = 'left'; break;
			default: vttCue.align = 'right'; break;
		}
	}
	// pauseOnExit
	vttCue.pauseOnExit = !!s.pauseOnExit;
}


/**
 * Add a cue to a text track as a Task. Validates times and track bounds.
 * Accepts an optional CueSettings (Maybe CueSettings) to apply VTT positioning.
 * Fails with InvalidArgument if startTime < 0, startTime >= endTime,
 * or the track index is out of range. Fails with ElementNotFound if missing.
 * @canopy-type String -> Int -> Float -> Float -> String -> a -> b
 * @name addCueTask
 */
var addCueTask = F6(function(id, trackIdx, startTime, endTime, text, settings)
{
	return _Scheduler_binding(function(callback)
	{
		var el = _Media_findElement(id);
		if (!el) { callback(_Scheduler_fail(_Media_elementNotFound())); return; }
		if (!el.textTracks || trackIdx < 0 || trackIdx >= el.textTracks.length) {
			callback(_Scheduler_fail(_Media_invalidArgument())); return;
		}
		if (startTime < 0 || startTime >= endTime) {
			callback(_Scheduler_fail(_Media_invalidArgument())); return;
		}
		try {
			var vttCue = new VTTCue(startTime, endTime, text);
			_Media_applyCueSettings(vttCue, settings);
			el.textTracks[trackIdx].addCue(vttCue);
			callback(_Scheduler_succeed(_Utils_Tuple0));
		} catch(e) {
			callback(_Scheduler_fail(_Media_invalidArgument()));
		}
	});
});


/**
 * Remove a cue from a text track by index as a Task. Validates track and cue bounds.
 * Fails with InvalidArgument if out of range; ElementNotFound if element missing.
 * @canopy-type String -> Int -> Int -> a
 * @name removeCueTask
 */
var removeCueTask = F3(function(id, trackIdx, cueIdx)
{
	return _Scheduler_binding(function(callback)
	{
		var el = _Media_findElement(id);
		if (!el) { callback(_Scheduler_fail(_Media_elementNotFound())); return; }
		var track = el.textTracks && el.textTracks[trackIdx];
		if (!track) { callback(_Scheduler_fail(_Media_invalidArgument())); return; }
		if (!track.cues || cueIdx < 0 || cueIdx >= track.cues.length) {
			callback(_Scheduler_fail(_Media_invalidArgument())); return;
		}
		try {
			track.removeCue(track.cues[cueIdx]);
			callback(_Scheduler_succeed(_Utils_Tuple0));
		} catch(e) {
			callback(_Scheduler_fail(_Media_invalidArgument()));
		}
	});
});


/**
 * Set the display mode of a text track as a Task. Validates track bounds.
 * Fails with InvalidArgument if out of range; ElementNotFound if element missing.
 * @canopy-type String -> Int -> String -> a
 * @name setTrackModeTask
 */
var setTrackModeTask = F3(function(id, trackIdx, mode)
{
	return _Scheduler_binding(function(callback)
	{
		var el = _Media_findElement(id);
		if (!el) { callback(_Scheduler_fail(_Media_elementNotFound())); return; }
		if (!el.textTracks || trackIdx < 0 || trackIdx >= el.textTracks.length) {
			callback(_Scheduler_fail(_Media_invalidArgument())); return;
		}
		el.textTracks[trackIdx].mode = mode;
		callback(_Scheduler_succeed(_Utils_Tuple0));
	});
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
					{ startTime: cue.startTime, endTime: cue.endTime, text: cue.text || '', settings: _Media_readCueSettings(cue) },
					result
				);
			}
		}
		callback(_Scheduler_succeed(result));
	});
});


// ============================================================================
// CUECHANGE HANDLERS
// ============================================================================

// Module-level registry: maps "elementId:trackIdx" -> { perform, msg, listener }
var _Media_cueChangeHandlers = {};


/**
 * Register a handler fired when active cues change on a track.
 * Removes any previously registered handler for the same key before adding.
 * @canopy-type a -> String -> Int -> b -> c
 * @name setCueChangeHandlerCmd
 */
var setCueChangeHandlerCmd = F4(function(taskPerform, id, trackIdx, msg)
{
	return A2(taskPerform, _Basics_never, _Scheduler_binding(function(callback)
	{
		var el = _Media_findElement(id);
		if (el && el.textTracks && el.textTracks[trackIdx]) {
			var key = id + ':' + trackIdx;
			var existing = _Media_cueChangeHandlers[key];
			if (existing) {
				el.textTracks[trackIdx].removeEventListener('cuechange', existing.listener);
			}
			var listener = function() {
				var entry = _Media_cueChangeHandlers[key];
				if (entry) {
					A2(entry.perform, _Basics_identity, _Scheduler_succeed(entry.msg));
				}
			};
			_Media_cueChangeHandlers[key] = { perform: taskPerform, msg: msg, listener: listener };
			el.textTracks[trackIdx].addEventListener('cuechange', listener);
		}
		callback(_Scheduler_succeed(_Utils_Tuple0));
	}));
});


/**
 * Deregister the cuechange handler for a specific track.
 * @canopy-type a -> String -> Int -> b
 * @name clearCueChangeHandlerCmd
 */
var clearCueChangeHandlerCmd = F3(function(taskPerform, id, trackIdx)
{
	return A2(taskPerform, _Basics_never, _Scheduler_binding(function(callback)
	{
		var key = id + ':' + trackIdx;
		var existing = _Media_cueChangeHandlers[key];
		if (existing) {
			var el = _Media_findElement(id);
			if (el && el.textTracks && el.textTracks[trackIdx]) {
				el.textTracks[trackIdx].removeEventListener('cuechange', existing.listener);
			}
			delete _Media_cueChangeHandlers[key];
		}
		callback(_Scheduler_succeed(_Utils_Tuple0));
	}));
});


// ============================================================================
// FAST SEEK
// ============================================================================

/**
 * Seek to approximately the given time, snapping to the nearest keyframe.
 * Falls back to currentTime assignment if fastSeek is unavailable.
 * @canopy-type a -> String -> Float -> b
 * @name fastSeekCmd
 */
var fastSeekCmd = F3(function(taskPerform, id, time)
{
	return A2(taskPerform, _Basics_never, _Scheduler_binding(function(callback)
	{
		var el = _Media_findElement(id);
		if (el) {
			if (typeof el.fastSeek === 'function') {
				try { el.fastSeek(time); } catch(e) { try { el.currentTime = time; } catch(e2) {} }
			} else {
				try { el.currentTime = time; } catch(e) {}
			}
		}
		callback(_Scheduler_succeed(_Utils_Tuple0));
	}));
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
		var result = (typeof el.canPlayType === 'function') ? el.canPlayType(mimeType) : '';
		el = null; // release reference immediately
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
function _Media_buildVideoConfig(v) {
	return { contentType: v.contentType, width: v.width, height: v.height,
	         bitrate: v.bitrate, framerate: v.framerate };
}

function _Media_buildAudioConfig(a) {
	return { contentType: a.contentType, channels: a.channels,
	         bitrate: a.bitrate, samplerate: a.samplerate };
}

function queryDecodingTask(config)
{
	return _Scheduler_binding(function(callback)
	{
		var fallback = { supported: false, smooth: false, powerEfficient: false };
		if (typeof navigator === 'undefined' || !navigator.mediaCapabilities) {
			callback(_Scheduler_succeed(fallback));
			return;
		}
		var mediaConfig = { type: _Media_decodingTypeToString(config.type_) };
		var q = config.query;
		if (typeof __canopy_debug !== 'undefined' && __canopy_debug) {
			switch (q.$) {
				case 'VideoOnly':
					mediaConfig.video = _Media_buildVideoConfig(q.a); break;
				case 'AudioOnly':
					mediaConfig.audio = _Media_buildAudioConfig(q.a); break;
				case 'VideoAndAudio':
					mediaConfig.video = _Media_buildVideoConfig(q.a);
					mediaConfig.audio = _Media_buildAudioConfig(q.b); break;
			}
		} else {
			switch (q.$) {
				case 0: mediaConfig.video = _Media_buildVideoConfig(q.a); break;
				case 1: mediaConfig.audio = _Media_buildAudioConfig(q.a); break;
				case 2:
					mediaConfig.video = _Media_buildVideoConfig(q.a);
					mediaConfig.audio = _Media_buildAudioConfig(q.b); break;
			}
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


// ============================================================================
// FRAME CAPTURE
// ============================================================================

/**
 * Capture a video frame at the given time and return as a PNG data URL.
 * Seeks to time, waits for seeked, draws to a hidden canvas, returns toDataURL.
 * Fails with ElementNotFound if video not in DOM, PermissionDenied on CORS taint.
 * @canopy-type String -> Float -> a
 * @name captureFrameAtTask
 */
var captureFrameAtTask = F2(function(id, time)
{
	return _Scheduler_binding(function(callback)
	{
		var el = _Media_findElement(id);
		if (!el) { callback(_Scheduler_fail(_Media_elementNotFound())); return; }
		var canvas = document.createElement('canvas');
		canvas.width = el.videoWidth || 640;
		canvas.height = el.videoHeight || 360;
		canvas.style.display = 'none';
		document.body.appendChild(canvas);

		function onSeeked() {
			el.removeEventListener('seeked', onSeeked);
			try {
				var ctx = canvas.getContext('2d');
				ctx.drawImage(el, 0, 0, canvas.width, canvas.height);
				var dataUrl = canvas.toDataURL('image/png');
				document.body.removeChild(canvas);
				callback(_Scheduler_succeed(dataUrl));
			} catch(e) {
				if (document.body.contains(canvas)) { document.body.removeChild(canvas); }
				callback(_Scheduler_fail(_Media_permissionDenied()));
			}
		}

		el.addEventListener('seeked', onSeeked);
		try {
			el.currentTime = time;
		} catch(e) {
			el.removeEventListener('seeked', onSeeked);
			if (document.body.contains(canvas)) { document.body.removeChild(canvas); }
			callback(_Scheduler_fail(_Media_permissionDenied()));
		}
	});
});


/**
 * Draw a video frame at the given time onto an existing canvas element.
 * Fails with ElementNotFound if video or canvas not in DOM, PermissionDenied on CORS taint.
 * @canopy-type String -> Float -> String -> a
 * @name drawFrameAtTask
 */
var drawFrameAtTask = F3(function(id, time, canvasId)
{
	return _Scheduler_binding(function(callback)
	{
		var el = _Media_findElement(id);
		if (!el) { callback(_Scheduler_fail(_Media_elementNotFound())); return; }
		var canvas = document.getElementById(canvasId);
		if (!canvas || typeof canvas.getContext !== 'function') {
			callback(_Scheduler_fail(_Media_elementNotFound())); return;
		}

		function onSeeked() {
			el.removeEventListener('seeked', onSeeked);
			try {
				var ctx = canvas.getContext('2d');
				ctx.drawImage(el, 0, 0, canvas.width, canvas.height);
				callback(_Scheduler_succeed(_Utils_Tuple0));
			} catch(e) {
				callback(_Scheduler_fail(_Media_permissionDenied()));
			}
		}

		el.addEventListener('seeked', onSeeked);
		try {
			el.currentTime = time;
		} catch(e) {
			el.removeEventListener('seeked', onSeeked);
			callback(_Scheduler_fail(_Media_permissionDenied()));
		}
	});
});


// ============================================================================
// REMOTE PLAYBACK
// ============================================================================

// Module-level registry: maps element id -> watchId (for cancelWatchAvailability)
var _Media_remoteWatchIds = {};


/**
 * Watch remote playback availability. Fires callback when devices appear/disappear.
 * Uses video.remote.watchAvailability (W3C) with Safari webkit fallback.
 * @canopy-type a -> String -> b -> c
 * @name watchRemoteAvailabilityCmd
 */
var watchRemoteAvailabilityCmd = F3(function(taskPerform, id, toMsg)
{
	return A2(taskPerform, _Basics_never, _Scheduler_binding(function(callback)
	{
		var el = _Media_findElement(id);
		if (el) {
			if (el.remote && typeof el.remote.watchAvailability === 'function') {
				// W3C Remote Playback API
				el.remote.watchAvailability(function(available) {
					A2(taskPerform, _Basics_identity, _Scheduler_succeed(A1(toMsg, available)));
				}).then(function(watchId) {
					_Media_remoteWatchIds[id] = { type: 'w3c', id: watchId, el: el };
				}, function() {});
			} else {
				// Safari webkit fallback
				var listener = function() {
					var available = !!el.webkitCurrentPlaybackTargetIsWireless;
					A2(taskPerform, _Basics_identity, _Scheduler_succeed(A1(toMsg, available)));
				};
				_Media_remoteWatchIds[id] = { type: 'webkit', listener: listener, el: el };
				el.addEventListener('webkitCurrentPlaybackTargetIsWirelessChanged', listener);
			}
		}
		callback(_Scheduler_succeed(_Utils_Tuple0));
	}));
});


/**
 * Cancel a remote availability watch.
 * @canopy-type a -> String -> b
 * @name cancelRemoteAvailabilityWatchCmd
 */
var cancelRemoteAvailabilityWatchCmd = F2(function(taskPerform, id)
{
	return A2(taskPerform, _Basics_never, _Scheduler_binding(function(callback)
	{
		var entry = _Media_remoteWatchIds[id];
		if (entry) {
			if (entry.type === 'w3c' && entry.el.remote && typeof entry.el.remote.cancelWatchAvailability === 'function') {
				try { entry.el.remote.cancelWatchAvailability(entry.id); } catch(e) {}
			} else if (entry.type === 'webkit' && entry.listener) {
				entry.el.removeEventListener('webkitCurrentPlaybackTargetIsWirelessChanged', entry.listener);
			}
			delete _Media_remoteWatchIds[id];
		}
		callback(_Scheduler_succeed(_Utils_Tuple0));
	}));
});


/**
 * Show the remote playback device picker.
 * Uses video.remote.prompt() (W3C) or webkitShowPlaybackTargetPicker() on Safari.
 * Fails with NotSupported if unavailable; PermissionDenied if outside user gesture.
 * @canopy-type String -> a
 * @name remotePromptTask
 */
function remotePromptTask(id)
{
	return _Scheduler_binding(function(callback)
	{
		var el = _Media_findElement(id);
		if (!el) { callback(_Scheduler_fail(_Media_elementNotFound())); return; }
		if (el.remote && typeof el.remote.prompt === 'function') {
			el.remote.prompt().then(
				function() { callback(_Scheduler_succeed(_Utils_Tuple0)); },
				function(err) {
					if (err && err.name === 'InvalidStateError') {
						callback(_Scheduler_fail(_Media_permissionDenied()));
					} else {
						callback(_Scheduler_fail(_Media_notSupported()));
					}
				}
			);
		} else if (typeof el.webkitShowPlaybackTargetPicker === 'function') {
			try {
				el.webkitShowPlaybackTargetPicker();
				callback(_Scheduler_succeed(_Utils_Tuple0));
			} catch(e) {
				callback(_Scheduler_fail(_Media_permissionDenied()));
			}
		} else {
			callback(_Scheduler_fail(_Media_notSupported()));
		}
	});
}


/**
 * Get the current remote playback connection state.
 * Returns Disconnected(0), Connecting(1), Connected(2).
 * @canopy-type String -> a
 * @name getRemoteStateTask
 */
function getRemoteStateTask(id)
{
	return _Scheduler_binding(function(callback)
	{
		var el = _Media_findElement(id);
		var state = (el && el.remote) ? el.remote.state : 'disconnected';
		var result;
		if (__canopy_debug) {
			if (state === 'connecting')  { result = { $: 'Connecting' }; }
			else if (state === 'connected') { result = { $: 'Connected' }; }
			else { result = { $: 'Disconnected' }; }
		} else {
			if (state === 'connecting')  { result = { $: 1 }; }
			else if (state === 'connected') { result = { $: 2 }; }
			else { result = { $: 0 }; }
		}
		callback(_Scheduler_succeed(result));
	});
}


// ============================================================================
// LIVE STREAMING HELPERS
// ============================================================================

/**
 * Check whether the media is live (duration === Infinity).
 * @canopy-type String -> a
 * @name isLiveTask
 */
function isLiveTask(id)
{
	return _Scheduler_binding(function(callback)
	{
		var el = _Media_findElement(id);
		callback(_Scheduler_succeed(!!(el && el.duration === Infinity)));
	});
}


/**
 * Get the stream type: Live(0) if duration === Infinity, else OnDemand(1).
 * @canopy-type String -> a
 * @name getStreamTypeTask
 */
function getStreamTypeTask(id)
{
	return _Scheduler_binding(function(callback)
	{
		var el = _Media_findElement(id);
		var live = !!(el && el.duration === Infinity);
		var result;
		if (__canopy_debug) {
			result = live ? { $: 'Live' } : { $: 'OnDemand' };
		} else {
			result = live ? { $: 0 } : { $: 1 };
		}
		callback(_Scheduler_succeed(result));
	});
}


/**
 * Seek to the live edge (seekable.end(seekable.length - 1)) as a fire-and-forget Cmd.
 * @canopy-type a -> String -> b
 * @name seekToLiveCmd
 */
var seekToLiveCmd = F2(function(taskPerform, id)
{
	return A2(taskPerform, _Basics_never, _Scheduler_binding(function(callback)
	{
		var el = _Media_findElement(id);
		if (el && el.seekable && el.seekable.length > 0) {
			try { el.currentTime = el.seekable.end(el.seekable.length - 1); } catch(e) {}
		}
		callback(_Scheduler_succeed(_Utils_Tuple0));
	}));
});


/**
 * Return the live playback edge position in seconds, or 0 if no seekable ranges.
 * @canopy-type String -> a
 * @name livePlaybackEdgeTask
 */
function livePlaybackEdgeTask(id)
{
	return _Scheduler_binding(function(callback)
	{
		var el = _Media_findElement(id);
		var edge = (el && el.seekable && el.seekable.length > 0)
			? el.seekable.end(el.seekable.length - 1)
			: 0;
		callback(_Scheduler_succeed(edge));
	});
}


/**
 * Return how far behind the live edge the player is (liveEdge - currentTime).
 * @canopy-type String -> a
 * @name liveLatencyTask
 */
function liveLatencyTask(id)
{
	return _Scheduler_binding(function(callback)
	{
		var el = _Media_findElement(id);
		var edge = (el && el.seekable && el.seekable.length > 0)
			? el.seekable.end(el.seekable.length - 1)
			: 0;
		var latency = el ? Math.max(0, edge - el.currentTime) : 0;
		callback(_Scheduler_succeed(latency));
	});
}


/**
 * Seek to (liveEdge - targetLatency), clamped to the seekable range.
 * @canopy-type a -> String -> Float -> b
 * @name seekToLatencyCmd
 */
var seekToLatencyCmd = F3(function(taskPerform, id, targetLatency)
{
	return A2(taskPerform, _Basics_never, _Scheduler_binding(function(callback)
	{
		var el = _Media_findElement(id);
		if (el && el.seekable && el.seekable.length > 0) {
			var edge = el.seekable.end(el.seekable.length - 1);
			var start = el.seekable.start(0);
			var target = Math.max(start, Math.min(edge, edge - targetLatency));
			try { el.currentTime = target; } catch(e) {}
		}
		callback(_Scheduler_succeed(_Utils_Tuple0));
	}));
});


// ============================================================================
// FULLSCREEN ELEMENT QUERY
// ============================================================================

/**
 * Return the MediaId of the element currently in fullscreen, or Nothing.
 * Checks both document.fullscreenElement and webkitFullscreenElement for Safari.
 * Returns Nothing if no element is fullscreen or the element has no id attribute.
 * @canopy-type () -> a
 * @name fullscreenElementTask
 */
function fullscreenElementTask(_v)
{
	return _Scheduler_binding(function(callback)
	{
		var el = document.fullscreenElement || document.webkitFullscreenElement;
		if (!el || typeof el.id !== 'string' || !el.id) {
			callback(_Scheduler_succeed(_Media_nothing));
		} else {
			var mediaId = __canopy_debug ? { $: 'MediaId', a: el.id } : { $: 0, a: el.id };
			callback(_Scheduler_succeed(_Media_just(mediaId)));
		}
	});
}
