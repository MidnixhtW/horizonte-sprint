/* Style of cv00: every #hzr screen fills the screen, and the layout of the map bar that HZcv.bar writes.

   The rules sit in the cascade layer "hzfull" and are all important. An important rule inside a layer beats every
   important rule outside one, so these win against the page's older id-padded selectors without a longer selector.
   Later builds add their own rules to the same layer: @layer hzfull{ ... !important }.

   #view and #world are switched with the hidden attribute, so no rule here gives either of them a display value
   without :not([hidden]). No rule depends on body classes that leak between screens (dash70 and the like).

   The middle row scrolls when it has to. A box that scrolls also cuts what is drawn outside its children, so it keeps
   8 px free on every side for the 6 px focus ring; the negative margin gives that room back.

   A screen slides in by a few pixels. It is exactly one screen tall, so without the clip on .wrap the page would be
   too tall for that moment, and the old pager would answer by adding its page buttons.

   --hzcv-z is the zoom the text-size setting puts on #view; heights are divided by it so a screen is one screen tall
   at every text size. */
module.exports = `@layer hzfull{
body{--hzcv-z:1}
body.ts1{--hzcv-z:1.12}
body.ts2{--hzcv-z:1.25}

body.hz-screen .wrap{max-width:none!important}
body.hz-screen #view:not([hidden]):not(:has(>#hzr)){max-width:1200px!important}
body.hz-screen .wrap:has(>#view:not([hidden])>#hzr){margin:0!important;padding:0!important;overflow:clip!important}
body.hz-screen #view:not([hidden]):has(>#hzr){max-width:none!important;margin:0!important;padding:0!important}
body.hz-screen #view:not([hidden])>#hzr{max-width:none!important;margin:0!important;box-sizing:border-box!important;height:calc(100dvh / var(--hzcv-z))!important;min-height:0!important;padding:16px 32px 0!important;display:grid!important;grid-template-columns:minmax(0,1fr)!important;grid-template-rows:auto minmax(0,1fr) auto!important;border:0!important;border-radius:0!important}
body.hz-screen #view:not([hidden])>#hzr>*{min-width:0!important}
body.hz-screen #view:not([hidden])>#hzr:not(.casa-explore)>:nth-child(2){min-height:0!important;overflow-y:auto!important;scrollbar-width:thin;scroll-padding:8px!important}
body.hz-screen #view:not([hidden])>#hzr:not(.casa-explore)>:nth-child(2):not(.casa-content,.vida-panel,.vida-result,.hzr-after,.hzr-review,.hzr-settings){margin:-8px -32px!important;padding:8px 32px!important}
body.hz-screen #view:not([hidden])>#hzr>.casa-content{margin:0 -32px!important;padding:12px 32px 8px!important}
body.hz-screen #view:not([hidden])>#hzr>:is(.hzr-after,.hzr-review,.hzr-settings){box-sizing:border-box!important;width:100%!important;padding:8px!important}
body.hz-screen #view:not([hidden])>#hzr>footer{box-sizing:border-box!important;margin:10px -32px 0!important;padding:8px 32px 10px!important;background:rgba(6,9,12,.55)!important}

body.hz-screen #view:not([hidden])>#hzr>:is(.vida-footer,.hzr-foot){display:flex!important}

body.hz-screen:is(.ts1,.ts2) #view:not([hidden])>#hzr.vida-shell{gap:9px!important;padding-top:8px!important}
body:is(.ts1,.ts2) #hzr.vida-shell>.vida-header{padding-bottom:8px!important}
body:is(.ts1,.ts2) #hzr.vida-shell .vida-dialogue-copy{gap:7px!important;padding:10px 16px!important}
body:is(.ts1,.ts2) #hzr.vida-shell .vida-dialogue :is(.vida-choices,.vida-assist){margin-top:2px!important}

#hzr.alma-shell>.alma-layout{grid-template-rows:minmax(0,1fr)!important}
#hzr.alma-shell .alma-hero{max-height:100%!important}
#hzr.alma-shell .alma-art{flex:0 1 auto!important;min-height:0!important}
#hzr.alma-shell :is(.alma-hero-copy,.alma-stats){flex:none!important}

#hzr .vida-brand,#hzr .hzr-brand,#hzr .casa-head>div:first-child>small{display:none!important}

body.hz-screen #view:not([hidden])>#hzr.casa-explore{padding-top:6px!important;justify-items:center!important}
body.hz-screen #view:not([hidden])>#hzr.casa-explore>.casa-head{justify-self:stretch!important;padding:0 4px 4px!important}
#hzr.casa-explore .casa-head h1{font-size:24px!important;line-height:1.1!important;margin:0!important}
#hzr.casa-explore .casa-wallet{font-size:19px!important;line-height:1.1!important}
body.hz-screen #view:not([hidden])>#hzr.casa-explore>.casa-stage{box-sizing:border-box!important;width:min(100%,calc((100dvh / var(--hzcv-z) - 118px) * 16 / 9))!important;margin:6px 0 0!important;align-self:start!important}
#hzr.casa-explore .casa-stage canvas{width:100%!important;height:auto!important;max-height:none!important;aspect-ratio:16/9!important}
body.hz-screen #view:not([hidden])>#hzr.casa-explore>footer{justify-self:stretch!important;margin-top:6px!important;padding:6px 32px 8px!important}
#hzr.casa-explore .casa-roomfooter .casa-btn{min-height:40px!important;padding:6px 12px!important}

#hzcvBar{order:30!important;flex:0 0 100%!important;box-sizing:border-box!important;display:flex!important;flex-wrap:nowrap!important;align-items:flex-start!important;gap:4px 24px!important;min-width:0!important;margin:-10px 0 0!important;padding:0 4px!important;text-align:left!important;font:600 15px/1.3 "Atkinson Hyperlegible",system-ui,sans-serif!important;color:#f5eee1!important}
#hzcvBar[hidden]{display:none!important}
#hzcvBar>span{font:inherit!important;color:inherit!important;display:block!important;min-width:0!important;white-space:normal!important;overflow:visible!important;overflow-wrap:break-word!important;text-overflow:clip!important}
#hzcvBar>span:empty{display:none!important}
#hzcvBar>[data-slot=goal]{flex:0 1 auto!important;max-width:30%!important;font-weight:750!important}
#hzcvBar>[data-slot=clue]{flex:0 1 auto!important;max-width:44%!important;color:#f6d79c!important}
#hzcvBar>[data-slot=prompt]{flex:0 1 auto!important;max-width:18%!important;margin-left:auto!important}
#hzcvBar>[data-slot=extra]{flex:0 1 auto!important;max-width:12%!important}
#hzcvBar small{font-size:13px!important;font-weight:500!important;color:#b4c2bf!important}
#hzcvBar kbd{font:inherit!important;font-size:13px!important;border:1px solid #547875!important;border-radius:5px!important;padding:1px 6px!important;margin-right:4px!important;color:#f6d79c!important}
#world .hud.hzcv-goal>#almaMapQuest{display:none!important}
}`;
