import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";

actor {
  // Mixins
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  // Types
  public type MediaType = {
    #image;
    #video;
  };

  public type MediaItem = {
    id : Text;
    userId : Principal;
    blob : Storage.ExternalBlob;
    filename : Text;
    mediaType : MediaType;
    mimeType : Text;
    fileSize : Nat;
    uploadedAt : Time.Time;
  };

  public type UserProfile = {
    name : Text;
  };

  // Storage
  let mediaItems = Map.empty<Text, MediaItem>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Media Management
  // Add media item for user
  public shared ({ caller }) func addMediaItem(blob : Storage.ExternalBlob, filename : Text, mediaType : MediaType, mimeType : Text, fileSize : Nat) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add media");
    };

    let id = filename;
    let mediaItem : MediaItem = {
      id;
      userId = caller;
      blob;
      filename;
      mediaType;
      mimeType;
      fileSize;
      uploadedAt = Time.now();
    };

    mediaItems.add(id, mediaItem);
    id;
  };

  // Get all media items for current user
  public query ({ caller }) func getUserMediaItems() : async [MediaItem] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can list media");
    };
    let iter = mediaItems.values();
    let filtered = iter.filter(func(item) { item.userId == caller });
    filtered.toArray();
  };

  // Delete media item (removes only the reference, not the external blob)
  public shared ({ caller }) func deleteMediaItem(id : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete media");
    };
    switch (mediaItems.get(id)) {
      case (null) { Runtime.trap("Media item not found") };
      case (?item) {
        // Verify ownership - only the owner can delete their media
        if (caller != item.userId) {
          Runtime.trap("Unauthorized: Can only delete your own media");
        };
        // The blob must be deleted on the external blob storage service.
        mediaItems.remove(id);
      };
    };
  };

  // Get single media item (returns reference to external blob)
  public query ({ caller }) func getMediaItem(id : Text) : async MediaItem {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can query media");
    };
    switch (mediaItems.get(id)) {
      case (null) { Runtime.trap("Media item not found") };
      case (?item) {
        // Verify ownership - only the owner can view their media
        if (caller != item.userId) {
          Runtime.trap("Unauthorized: Can only view your own media");
        };
        item;
      };
    };
  };
};
