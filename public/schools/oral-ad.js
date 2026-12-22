// A new spoken lesson, played inside a school: the school's sign-in and score saving first, then the lesson player.
if (!window.__SCH_NOT_READY) {
  await import("/schools/bridge.js");
  await import("/levels/adult/adult-engine.js?v=ad1");
}
