
//
//  Use this file to import your target's public headers that you would
//  like to expose to Swift.
//

// The macOS app delegate builds its React Native factory through
// BeaTrackFamCreateMacReactNativeFactory (see
// BeaTrackFamMacReactNativeFactory.h) so the Expo runtime is installed
// at startup — with the vanilla factory the app launches to a blank
// white window because globalThis.expo is never installed.
#import "BeaTrackFamMacReactNativeFactory.h"
