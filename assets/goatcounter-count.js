// GoatCounter: https://www.goatcounter.com
// Modified for RuleOfTwo: minimizes collected data to fixed pages, events and campaigns.
// This file is released under the ISC license: https://opensource.org/licenses/ISC
;(function() {
	'use strict';

	// Local modification: count only the RuleOfTwo homepage. Never count the free
	// checker or any other page, even if this script is included there by mistake.
	if ((location.hostname !== 'ruleoftwoaudit.com' && location.hostname !== 'www.ruleoftwoaudit.com') ||
		(location.pathname !== '/' && location.pathname !== '/index.html'))
		return

	window.goatcounter = window.goatcounter || {}

	// Load settings from data-goatcounter-settings.
	var s = document.querySelector('script[data-goatcounter]')
	if (s && s.dataset.goatcounterSettings) {
		try         { var set = JSON.parse(s.dataset.goatcounterSettings) }
		catch (err) { console.error('invalid JSON in data-goatcounter-settings') }
		for (var k in set)
			if (['no_onload', 'no_events', 'allow_local', 'allow_frame', 'path', 'title', 'referrer', 'event'].indexOf(k) > -1)
				window.goatcounter[k] = set[k]
	}

	var enc = encodeURIComponent

	// Exact approved combinations: source, medium, campaign, optional content.
	// The Google Ads combinations do not activate the campaign.
	var campaigns = [
		['website', 'site', 'launch1231'],
		['google', 'cpc', 'ads0104', 'rsa_main'],
		['google', 'cpc', 'ads0104', 'sl_app'],
		['google', 'cpc', 'ads0104', 'sl_free'],
		['google', 'cpc', 'ads0104', 'sl_kit'],
		['google', 'cpc', 'ads0104', 'sl_firstlook']
	]
	var campaign_keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content']
	var page_title = 'RuleOfTwo | Nobody approved. It ran anyway. | Free check for AI agents'
	var event_titles = { 'free-check': 'Run the free check' }

	var get_campaign = function() {
		try {
			var search = location.search
			if (typeof search !== 'string' || search === '' || search === '?')
				return ''
			var parts = (search.charAt(0) === '?' ? search.substr(1) : search).split('&')
			var found = {}
			for (var i = 0; i < parts.length; i++) {
				if (parts[i] === '')
					continue
				var eq = parts[i].indexOf('=')
				var key = decodeURIComponent(eq < 0 ? parts[i] : parts[i].substr(0, eq))
				var value = decodeURIComponent(eq < 0 ? '' : parts[i].substr(eq + 1))
				var lower = key.trim().toLowerCase()
				if (lower.indexOf('utm_') !== 0 && lower.indexOf('utm%') !== 0)
					continue
				// Unknown, conflicting or differently spelled campaign fields invalidate
				// the attribution. Unrelated fields and click IDs are simply omitted.
				if (campaign_keys.indexOf(key) < 0 || Object.prototype.hasOwnProperty.call(found, key))
					return ''
				found[key] = value
			}
			for (var j = 0; j < campaigns.length; j++) {
				var c = campaigns[j]
				if (Object.keys(found).length !== c.length)
					continue
				var match = true, out = []
				for (var n = 0; n < c.length; n++) {
					if (!Object.prototype.hasOwnProperty.call(found, campaign_keys[n]) || found[campaign_keys[n]] !== c[n]) {
						match = false
						break
					}
					out.push(campaign_keys[n] + '=' + c[n])
				}
				if (match)
					return '?' + out.join('&')
			}
		} catch (err) {
			// Discard malformed queries without logging their contents.
		}
		return ''
	}

	var clean_path = function(value) {
		if (typeof value !== 'string')
			return null
		var path = value.split('#')[0].split('?')[0]
		return (path === '/' || path === '/index.html') ? '/' : null
	}

	var origin_only = function(value) {
		try {
			if (typeof value !== 'string' || !/^https?:\/\//i.test(value))
				return ''
			var u = new URL(value)
			return (u.protocol === 'https:' || u.protocol === 'http:') ? u.origin : ''
		} catch (err) {
			return ''
		}
	}

	// Get all data we're going to send off to the counter endpoint.
	window.goatcounter.get_data = function(vars) {
		vars = vars || {}
		var event = !!(vars.event || goatcounter.event)
		var p = (vars.path === undefined ? goatcounter.path : vars.path)
		var r = (vars.referrer === undefined ? goatcounter.referrer : vars.referrer)

		// Titles are always fixed; arbitrary document or element text is never sent.
		if (event) {
			if (typeof p === 'function') p = p('')
			var known_event = typeof p === 'string' && Object.prototype.hasOwnProperty.call(event_titles, p)
			p = known_event ? p : null
		} else {
			if (typeof p === 'function') p = p(get_path())
			else if (is_empty(p)) p = get_path()
			p = clean_path(p)
		}

		if (typeof r === 'function') r = r(origin_only(document.referrer))
		else if (is_empty(r)) r = document.referrer

		var data = {
			p: p,
			r: origin_only(r),
			t: p === null ? '' : (event ? event_titles[p] : page_title),
			e: event,
			s: window.screen.width,
			b: is_bot(),
			q: get_campaign()
		}

		var ns = vars.no_session
		if (typeof ns === 'function') ns = ns(false)
		if (ns === true || ns === 1 || ns === '1' || ns === 't' || ns === 'true')
			data.ns = true
		return data
	}

	// Check if a value is "empty" for the purpose of get_data().
	var is_empty = function(v) { return v === null || v === undefined || typeof(v) === 'function' }

	// See if this looks like a bot; there is some additional filtering on the
	// backend, but these properties can't be fetched from there.
	var is_bot = function() {
		// Headless browsers are probably a bot.
		var w = window, d = document
		if (w.callPhantom || w._phantom || w.phantom)
			return 150
		if (w.__nightmare)
			return 151
		if (d.__selenium_unwrapped || d.__webdriver_evaluate || d.__driver_evaluate)
			return 152
		if (navigator.webdriver)
			return 153
		return 0
	}

	// Object to urlencoded string, starting with a ?.
	var urlencode = function(obj) {
		var p = []
		for (var k in obj)
			if (obj[k] !== '' && obj[k] !== null && obj[k] !== undefined && obj[k] !== false)
				p.push(enc(k) + '=' + enc(obj[k]))
		return '?' + p.join('&')
	}

	// Show a warning in the console.
	var warn = function(msg) {
		if (console && 'warn' in console)
			console.warn('goatcounter: ' + msg)
	}

	// Get the endpoint to send requests to.
	var get_endpoint = function() {
		var s = document.querySelector('script[data-goatcounter]')
		return (s && s.dataset.goatcounter) ? s.dataset.goatcounter : goatcounter.endpoint
	}

	// Get current path.
	var get_path = function() {
		var loc = location,
			c = document.querySelector('link[rel="canonical"][href]')
		if (c) {  // May be relative or point to different domain.
			var a = document.createElement('a')
			a.href = c.href
			if (a.hostname.replace(/^www\./, '') === location.hostname.replace(/^www\./, ''))
				loc = a
		}
		return loc.pathname.split('#')[0].split('?')[0] || '/'
	}

	// Run function after DOM is loaded.
	var on_load = function(f) {
		if (document.body === null)
			document.addEventListener('DOMContentLoaded', function() { f() }, false)
		else
			f()
	}

	// Filter some requests that we (probably) don't want to count.
	window.goatcounter.filter = function() {
		if ('visibilityState' in document && document.visibilityState === 'prerender')
			return 'visibilityState'
		if (!goatcounter.allow_frame && location !== parent.location)
			return 'frame'
		if (!goatcounter.allow_local && location.hostname.match(/(localhost$|^127\.|^10\.|^172\.(1[6-9]|2[0-9]|3[0-1])\.|^192\.168\.|^0\.0\.0\.0$)/))
			return 'localhost'
		if (!goatcounter.allow_local && location.protocol === 'file:')
			return 'localfile'
		if (localStorage && localStorage.getItem('skipgc') === 't')
			return 'disabled with #toggle-goatcounter'
		return false
	}

	// Get URL to send to GoatCounter.
	window.goatcounter.url = function(vars) {
		var data = window.goatcounter.get_data(vars || {})
		if (data.p === null)  // null from user callback or an unknown page/event.
			return
		data.rnd = Math.random().toString(36).substr(2, 5)  // Browsers don't always listen to Cache-Control.

		var endpoint = get_endpoint()
		if (!endpoint)
			return warn('no endpoint found')

		return endpoint + urlencode(data)
	}

	// Count a hit.
	window.goatcounter.count = function(vars) {
		var f = goatcounter.filter()
		if (f)
			return warn('not counting because of: ' + f)
		var url = goatcounter.url(vars)
		if (!url)
			return warn('not counting because path or event is not an approved value')

		// Local change: this site only allows the image request (img-src).
		// Chrome's sendBeacon returns true even when CSP blocks the request,
		// so the original fallback never ran. Always use the image path.
		if (true) {
			// This mostly fails due to being blocked by CSP; try again with an
			// image-based fallback.
			var img = document.createElement('img')
			img.referrerPolicy = 'no-referrer'
			img.setAttribute('referrerpolicy', 'no-referrer')
			img.src = url
			img.style.position = 'absolute'  // Affect layout less.
			img.style.bottom = '0px'
			img.style.width = '1px'
			img.style.height = '1px'
			img.loading = 'eager'
			img.setAttribute('alt', '')
			img.setAttribute('aria-hidden', 'true')

			var rm = function() { if (img && img.parentNode) img.parentNode.removeChild(img) }
			img.addEventListener('load', rm, false)
			document.body.appendChild(img)
		}
	}

	// Get a query parameter, only from the approved campaign combination.
	window.goatcounter.get_query = function(name) {
		var q = get_campaign()
		if (!q)
			return
		var pairs = q.substr(1).split('&')
		for (var i = 0; i < pairs.length; i++) {
			var pair = pairs[i].split('=')
			if (pair[0] === name)
				return pair[1]
		}
	}

	// Track click events.
	window.goatcounter.bind_events = function() {
		if (!document.querySelectorAll)  // Just in case someone uses an ancient browser.
			return

		var send = function(elem) {
			return function() {
				var event_name = elem.dataset.goatcounterClick
				if (typeof event_name !== 'string' || !Object.prototype.hasOwnProperty.call(event_titles, event_name))
					return
				goatcounter.count({
					event:      true,
					path:       event_name,
					referrer:   (elem.dataset.goatcounterReferrer || elem.dataset.goatcounterReferral || ''),
					no_session: ['1', 't', 'true'].indexOf((elem.dataset.goatcounterNoSession || '').toLowerCase()) !== -1,
				})
			}
		}

		Array.prototype.slice.call(document.querySelectorAll("*[data-goatcounter-click]")).forEach(function(elem) {
			if (elem.dataset.goatcounterBound)
				return
			var f = send(elem)
			elem.addEventListener('click', f, false)
			elem.addEventListener('auxclick', f, false)  // Middle click.
			elem.dataset.goatcounterBound = 'true'
		})
	}

	// The visit counter is private. Public counter badges are not used by this site.
	window.goatcounter.visit_count = function() {}

	// Make it easy to skip your own views.
	if (location.hash === '#toggle-goatcounter') {
		if (localStorage.getItem('skipgc') === 't') {
			localStorage.removeItem('skipgc', 't')
			alert('GoatCounter tracking is now ENABLED in this browser.')
		}
		else {
			localStorage.setItem('skipgc', 't')
			alert('GoatCounter tracking is now DISABLED in this browser until ' + location + ' is loaded again.')
		}
	}

	if (!goatcounter.no_onload)
		on_load(function() {
			// 1. Page is visible, count request.
			// 2. Page is not yet visible; wait until it switches to 'visible' and count.
			// See #487
			if (!('visibilityState' in document) || document.visibilityState === 'visible')
				goatcounter.count()
			else {
				var f = function(e) {
					if (document.visibilityState !== 'visible')
						return
					document.removeEventListener('visibilitychange', f)
					goatcounter.count()
				}
				document.addEventListener('visibilitychange', f)
			}

			if (!goatcounter.no_events)
				goatcounter.bind_events()
		})
})();
