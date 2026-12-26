import ExpoModulesCore
import MediaPlayer

// Next and Previous on the iPhone lock screen, in Control Center and on headsets (docs/LOCK-SCREEN.md). iOS has one
// command centre for the whole app. expo-audio 58.0.12 (ios/MediaController.swift) uses play, pause, toggle, position and
// the two skip-by-seconds commands there. Its own next and previous are for its playlists only: for the one player this app
// has they are switched off and answer "failed", so this module takes them out and looks after those two. iOS itself turns a headset's double press into "next track" and a triple press into "previous track".
// A press comes back to the app as the event "onTrackButton", and the app moves its own list.
public class TrackButtonsModule: Module {
  // Main thread only.
  private var nextTarget: Any?
  private var previousTarget: Any?

  public func definition() -> ModuleDefinition {
    Name("SangatTrackButtons")

    Events("onTrackButton")

    // Which of the two exist now. iOS shows the skip-by-seconds buttons instead while those are on, so the app turns
    // expo-audio's showSeekForward and showSeekBackward off when it offers these.
    Function("setTrackButtons") { (next: Bool, previous: Bool) in
      DispatchQueue.main.async { [weak self] in
        self?.setButtons(next: next, previous: previous)
      }
    }

    // This object may be gone by the time the main thread gets there, so the handlers are taken along.
    OnDestroy {
      let next = self.nextTarget
      let previous = self.previousTarget
      DispatchQueue.main.async {
        let center = MPRemoteCommandCenter.shared()
        if let next {
          center.nextTrackCommand.removeTarget(next)
        }
        if let previous {
          center.previousTrackCommand.removeTarget(previous)
        }
      }
    }
  }

  private func setButtons(next: Bool, previous: Bool) {
    let center = MPRemoteCommandCenter.shared()
    nextTarget = put(center.nextTrackCommand, on: next, action: "next")
    previousTarget = put(center.previousTrackCommand, on: previous, action: "previous")
  }

  // One handler while the button exists and none while it does not, so a press can never do nothing or act twice. expo-audio
  // puts its own back at every setActiveForLockScreen(true), so everything on the command is taken away first.
  private func put(_ command: MPRemoteCommand, on: Bool, action: String) -> Any? {
    command.isEnabled = on
    command.removeTarget(nil)
    if !on {
      return nil
    }
    return command.addTarget { [weak self] _ in
      guard let self else {
        return .commandFailed
      }
      self.sendEvent("onTrackButton", ["action": action])
      return .success
    }
  }
}
