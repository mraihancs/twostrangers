import type { Language, ReportReason } from './protocol';

export interface Translations {
  brandName: string;
  langToggleLabel: string;
  friendsButton: string;
  themeToggleLabel: string;
  heroTitle: string;
  heroSubtitle: string;
  onlineSingular: string;
  onlinePlural: string;
  waitingInline: string;
  modeLabel: string;
  modeText: string;
  modeVideo: string;
  regionLabel: string;
  regionWorldwide: string;
  regionBd: string;
  interestsLabel: string;
  interestsPlaceholder: string;
  startTextChat: string;
  startVideoCall: string;
  privateNoticeTitle: string;
  trustNoAccount: string;
  trustTemporary: string;
  trustAutoDeleted: string;
  disclaimer: string;
  mapConnected: string;
  mapGreeting: string;
  mapBadge: string;
  faqTitle: string;
  faqs: { q: string; a: string }[];
  footerAbout: string;
  footerGuidelines: string;
  footerTerms: string;
  footerPrivacy: string;
  footerContact: string;
  waitingTitleText: string;
  waitingTitleVideo: string;
  waitingSubtitle: string;
  waitingPrivateTitle: string;
  waitingPrivateSubtitle: string;
  waitingQueueNote: string;
  copyInviteLink: string;
  copiedInviteLink: string;
  shareHint: string;
  cancelSearch: string;
  connectedLabel: string;
  strangerName: string;
  youLabel: string;
  regionTagBd: string;
  regionTagGlobal: string;
  sharedInterestsLabel: string;
  privateRoomTag: string;
  typingIndicator: string;
  messagePlaceholder: string;
  sendButton: string;
  nextButton: string;
  nextConfirmButton: string;
  stopButton: string;
  homeButton: string;
  reportButton: string;
  videoCallButton: string;
  endVideoButton: string;
  addFriendButton: string;
  friendRequestedLabel: string;
  friendSavedLabel: string;
  incomingFriendTitle: string;
  incomingFriendBody: string;
  acceptButton: string;
  declineButton: string;
  incomingVideoTitle: string;
  incomingVideoBody: string;
  videoRequestSent: string;
  sysConnected: string;
  sysVideoStarted: string;
  sysVideoEnded: string;
  sysFriendSaved: string;
  partnerLeftTitle: string;
  partnerLeftBody: string;
  findNewStranger: string;
  connectingVideo: string;
  videoLiveLabel: string;
  micMute: string;
  micUnmute: string;
  camOff: string;
  camOn: string;
  flipCamera: string;
  toggleChatPanel: string;
  mediaDeniedTitle: string;
  mediaDeniedBody: string;
  retryCamera: string;
  continueTextOnly: string;
  peerCameraOff: string;
  waitingPeerVideo: string;
  friendsTitle: string;
  friendsEmptyTitle: string;
  friendsEmptyBody: string;
  friendsReconnect: string;
  friendsRemove: string;
  friendsAliasPlaceholder: string;
  friendsSaveAlias: string;
  yourAliasLabel: string;
  reportTitle: string;
  reportSubtitle: string;
  reportReasonLabel: string;
  reportDetailsLabel: string;
  reportDetailsPlaceholder: string;
  reportSubmit: string;
  reportReasons: Record<ReportReason, string>;
  reportSuccess: string;
  closeButton: string;
  saveButton: string;
  connectionLost: string;
  reconnecting: string;
  infoContent: {
    about: { title: string; paragraphs: string[] };
    guidelines: { title: string; paragraphs: string[] };
    terms: { title: string; paragraphs: string[] };
    privacy: { title: string; paragraphs: string[] };
    contact: { title: string; paragraphs: string[] };
  };
}

export const translations: Record<Language, Translations> = {
  en: {
    brandName: 'Two Strangers Live',
    langToggleLabel: 'বাংলা',
    friendsButton: 'Your Friends',
    themeToggleLabel: 'Toggle theme',
    heroTitle: 'Talk to a random stranger, instantly.',
    heroSubtitle: 'Anonymous text chat & live video calling. Free forever. Zero signup.',
    onlineSingular: 'person online now',
    onlinePlural: 'people online now',
    waitingInline: 'in queue',
    modeLabel: 'Chat mode',
    modeText: 'Text Chat',
    modeVideo: 'Video Call',
    regionLabel: 'Match region',
    regionWorldwide: 'Worldwide',
    regionBd: 'Bangladesh',
    interestsLabel: 'Interests (optional)',
    interestsPlaceholder: 'music, cricket, movies, dhaka...',
    startTextChat: 'Start chatting',
    startVideoCall: 'Start video call',
    privateNoticeTitle: 'Private & Ephemeral',
    trustNoAccount: 'No account needed',
    trustTemporary: 'Temporary chats',
    trustAutoDeleted: 'Auto-deleted on exit',
    disclaimer:
      'Every conversation vanishes as soon as you leave. Video calls connect directly peer-to-peer. Ages 18+ only.',
    mapConnected: 'Connected',
    mapGreeting: 'Hi from Bangladesh 👋',
    mapBadge: 'Private · Text & Video',
    faqTitle: 'Frequently Asked Questions',
    faqs: [
      {
        q: 'Is Two Strangers Live free with no signup?',
        a: 'Yes. Start a text chat or live video call immediately with no account, email, phone number, or password.',
      },
      {
        q: 'How does video calling work?',
        a: 'Video calls use direct browser-to-browser WebRTC. You can start directly in Video Call mode, or tap the Video icon during any text chat to invite your partner to turn on cameras.',
      },
      {
        q: 'Are my chat messages or video saved anywhere?',
        a: 'No. Conversations exist only in live memory while you are connected and vanish when either stranger leaves or taps Next.',
      },
      {
        q: 'Can I match with Bangladesh or Worldwide strangers?',
        a: 'Yes. Choose Bangladesh to prioritize local matches (falling back to Worldwide after 15 seconds if nobody is waiting), or pick Worldwide to talk with anyone.',
      },
    ],
    footerAbout: 'About',
    footerGuidelines: 'Guidelines',
    footerTerms: 'Terms',
    footerPrivacy: 'Privacy',
    footerContact: 'Contact',
    waitingTitleText: 'Looking for a stranger…',
    waitingTitleVideo: 'Finding someone for video…',
    waitingSubtitle: 'You will connect automatically as soon as another person joins.',
    waitingPrivateTitle: 'Waiting for your invite…',
    waitingPrivateSubtitle: 'Share the private room link below so another person can join you directly.',
    waitingQueueNote: 'Matched by live server queue',
    copyInviteLink: 'Copy invite link',
    copiedInviteLink: 'Invite link copied',
    shareHint: 'Open this link in a second browser tab or send it to a friend to connect instantly.',
    cancelSearch: 'Cancel',
    connectedLabel: 'Connected',
    strangerName: 'Stranger',
    youLabel: 'You',
    regionTagBd: 'Bangladesh',
    regionTagGlobal: 'Worldwide',
    sharedInterestsLabel: 'Shared interests',
    privateRoomTag: 'Private room',
    typingIndicator: 'Stranger is typing…',
    messagePlaceholder: 'Type a message…',
    sendButton: 'Send',
    nextButton: 'Next',
    nextConfirmButton: 'Sure? Next',
    stopButton: 'Stop',
    homeButton: 'Home',
    reportButton: 'Report',
    videoCallButton: 'Video',
    endVideoButton: 'End video',
    addFriendButton: 'Add friend',
    friendRequestedLabel: 'Request sent',
    friendSavedLabel: 'Saved',
    incomingFriendTitle: 'Friend request',
    incomingFriendBody: 'wants to save a private reconnect code with you.',
    acceptButton: 'Accept',
    declineButton: 'Decline',
    incomingVideoTitle: 'Video call invite',
    incomingVideoBody: 'Stranger wants to switch this chat to a live video call.',
    videoRequestSent: 'Video call invite sent. Waiting for stranger…',
    sysConnected: 'You are now connected with a stranger. Say hello!',
    sysVideoStarted: 'Live video call started.',
    sysVideoEnded: 'Video call ended. You can keep chatting by text.',
    sysFriendSaved: 'Mutual friend saved. Find them anytime in Your Friends.',
    partnerLeftTitle: 'Stranger disconnected',
    partnerLeftBody: 'This conversation has ended and all messages will clear when you leave.',
    findNewStranger: 'Find new stranger',
    connectingVideo: 'Connecting camera & peer…',
    videoLiveLabel: 'Live video',
    micMute: 'Mute microphone',
    micUnmute: 'Unmute microphone',
    camOff: 'Turn off camera',
    camOn: 'Turn on camera',
    flipCamera: 'Switch camera',
    toggleChatPanel: 'Chat',
    mediaDeniedTitle: 'Camera or microphone unavailable',
    mediaDeniedBody:
      'Allow camera and microphone permissions in your browser, or continue chatting with text while you check your device.',
    retryCamera: 'Retry camera',
    continueTextOnly: 'Continue in text',
    peerCameraOff: 'Stranger turned off their camera',
    waitingPeerVideo: 'Waiting for stranger’s video…',
    friendsTitle: 'Your Friends',
    friendsEmptyTitle: 'No saved friends yet',
    friendsEmptyBody:
      'During any chat, click Add friend. When both sides accept, a private reconnect room code is saved right in this browser.',
    friendsReconnect: 'Open room',
    friendsRemove: 'Remove',
    friendsAliasPlaceholder: 'Optional nickname',
    friendsSaveAlias: 'Save nickname',
    yourAliasLabel: 'Your nickname',
    reportTitle: 'Report stranger',
    reportSubtitle: 'Submitting a report ends this session immediately.',
    reportReasonLabel: 'Reason',
    reportDetailsLabel: 'Details (optional)',
    reportDetailsPlaceholder: 'Briefly describe what happened…',
    reportSubmit: 'Submit report',
    reportReasons: {
      harassment: 'Harassment or hate speech',
      inappropriate: 'Inappropriate content or behavior',
      spam: 'Spam, scams, or external links',
      underage: 'Suspected underage user',
      other: 'Other safety concern',
    },
    reportSuccess: 'Report received. You have been disconnected from this session.',
    closeButton: 'Close',
    saveButton: 'Save',
    connectionLost: 'Connection lost',
    reconnecting: 'Reconnecting to server…',
    infoContent: {
      about: {
        title: 'About Two Strangers Live',
        paragraphs: [
          'Two Strangers Live connects two people instantly for spontaneous 1-on-1 text chats and live peer-to-peer video calls without forcing accounts, profiles, or feeds.',
          'Built with bilingual English and Bangla support, you can match across Bangladesh or with strangers anywhere in the world, share optional interests, and upgrade any text chat to video when both sides agree.',
        ],
      },
      guidelines: {
        title: 'Community Guidelines',
        paragraphs: [
          'Be respectful. Treat every stranger as a real person with kindness and patience.',
          'Keep it safe and 18+. Harassment, explicit imagery, threats, scams, or sharing someone else’s private details are strictly prohibited.',
          'Never share passwords, home addresses, financial details, or personal phone numbers with people you just met.',
          'Use the Report button immediately if someone crosses a line. Disconnecting is always one click away.',
        ],
      },
      terms: {
        title: 'Terms of Use',
        paragraphs: [
          'By using Two Strangers Live, you confirm that you are at least 18 years old and agree to follow the Community Guidelines.',
          'All sessions are anonymous and provided as-is. We may disconnect or restrict access if abuse or automated spam is detected.',
        ],
      },
      privacy: {
        title: 'Privacy & Ephemeral Data',
        paragraphs: [
          'Chat messages are relayed live through WebSocket rooms and are not stored in any database. Once both participants disconnect, messages disappear.',
          'Video and audio flow peer-to-peer over WebRTC using STUN negotiation. The server only relays connection signaling inside your active room.',
          'Theme preference, language choice, optional interest tags, and mutually saved friend room codes are stored locally inside your own browser.',
        ],
      },
      contact: {
        title: 'Contact & Feedback',
        paragraphs: [
          'For safety reports during a live chat, use the Report button inside the chat header so the session context is captured right away.',
          'Two Strangers Live is built for fast, respectful global and Bangladesh conversations. Always prioritize your privacy and wellbeing online.',
        ],
      },
    },
  },
  bn: {
    brandName: 'টু স্ট্রেঞ্জার্স লাইভ',
    langToggleLabel: 'English',
    friendsButton: 'আপনার বন্ধুরা',
    themeToggleLabel: 'থিম পরিবর্তন করুন',
    heroTitle: 'একজন অপরিচিতের সাথে কথা বলুন, মুহূর্তেই।',
    heroSubtitle: 'বেনামি টেক্সট চ্যাট ও লাইভ ভিডিও কল। সম্পূর্ণ ফ্রি। কোনো সাইনআপ নেই।',
    onlineSingular: 'জন এখন অনলাইনে',
    onlinePlural: 'জন এখন অনলাইনে',
    waitingInline: 'জন অপেক্ষায়',
    modeLabel: 'চ্যাট মোড',
    modeText: 'টেক্সট চ্যাট',
    modeVideo: 'ভিডিও কল',
    regionLabel: 'অঞ্চল নির্বাচন',
    regionWorldwide: 'বিশ্বব্যাপী',
    regionBd: 'বাংলাদেশ',
    interestsLabel: 'পছন্দের বিষয় (ঐচ্ছিক)',
    interestsPlaceholder: 'গান, ক্রিকেট, মুভি, ঢাকা...',
    startTextChat: 'চ্যাট শুরু করুন',
    startVideoCall: 'ভিডিও কল শুরু করুন',
    privateNoticeTitle: 'ব্যক্তিগত ও অস্থায়ী',
    trustNoAccount: 'অ্যাকাউন্ট লাগে না',
    trustTemporary: 'অস্থায়ী কথোপকথন',
    trustAutoDeleted: 'বের হলেই মুছে যায়',
    disclaimer:
      'বের হয়ে গেলেই প্রতিটি চ্যাট সাথে সাথে মুছে যায়। ভিডিও কল সরাসরি পিয়ার-টু-পিয়ারে চলে। শুধুমাত্র ১৮+ বয়সের জন্য।',
    mapConnected: 'সংযুক্ত',
    mapGreeting: 'বাংলাদেশ থেকে হ্যালো 👋',
    mapBadge: 'ব্যক্তিগত · টেক্সট ও ভিডিও',
    faqTitle: 'সাধারণ জিজ্ঞাসা',
    faqs: [
      {
        q: 'টু স্ট্রেঞ্জার্স লাইভ কি সম্পূর্ণ ফ্রি এবং সাইনআপ ছাড়া?',
        a: 'হ্যাঁ। কোনো অ্যাকাউন্ট, ইমেইল বা ফোন নম্বর ছাড়াই সাথে সাথে টেক্সট চ্যাট বা ভিডিও কল শুরু করতে পারবেন।',
      },
      {
        q: 'ভিডিও কল কীভাবে কাজ করে?',
        a: 'ভিডিও কল সরাসরি ব্রাউজার-টু-ব্রাউজার WebRTC-তে চলে। আপনি সরাসরি ভিডিও কল মোডে শুরু করতে পারেন অথবা টেক্সট চ্যাট চলাকালীন ভিডিও আইকনে ট্যাপ করে আমন্ত্রণ পাঠাতে পারেন।',
      },
      {
        q: 'আমার মেসেজ বা ভিডিও কি কোথাও সংরক্ষণ হয়?',
        a: 'না। কথোপকথন শুধুমাত্র লাইভ মেমোরিতে থাকে এবং দুজনের কেউ বের হলেই বা Next চাপলেই মুছে যায়।',
      },
      {
        q: 'আমি কি বাংলাদেশ বা বিশ্বব্যাপী মানুষের সাথে কথা বলতে পারব?',
        a: 'হ্যাঁ। বাংলাদেশ বেছে নিলে আগে দেশি ইউজারের সাথে মেলাবে (১৫ সেকেন্ডে কেউ না থাকলে বিশ্বব্যাপী চেষ্টা করবে), অথবা সরাসরি বিশ্বব্যাপী নির্বাচন করুন।',
      },
    ],
    footerAbout: 'সম্পর্কে',
    footerGuidelines: 'নিয়মাবলি',
    footerTerms: 'শর্তাবলি',
    footerPrivacy: 'গোপনীয়তা',
    footerContact: 'যোগাযোগ',
    waitingTitleText: 'অপরিচিত কাউকে খোঁজা হচ্ছে…',
    waitingTitleVideo: 'ভিডিও কলের জন্য কাউকে খোঁজা হচ্ছে…',
    waitingSubtitle: 'অন্য কেউ যোগ দিলেই আপনি স্বয়ংক্রিয়ভাবে সংযুক্ত হয়ে যাবেন।',
    waitingPrivateTitle: 'আমন্ত্রিত ব্যক্তির অপেক্ষায়…',
    waitingPrivateSubtitle: 'নিচের প্রাইভেট লিংকটি শেয়ার করুন যাতে অন্যজন সরাসরি যুক্ত হতে পারে।',
    waitingQueueNote: 'লাইভ সার্ভার কিউ থেকে মিলানো হচ্ছে',
    copyInviteLink: 'লিংক কপি করুন',
    copiedInviteLink: 'লিংক কপি হয়েছে',
    shareHint: 'এই লিংকটি অন্য একটি ব্রাউজার ট্যাবে খুলুন অথবা বন্ধুকে পাঠান সরাসরি যুক্ত হতে।',
    cancelSearch: 'বাতিল',
    connectedLabel: 'সংযুক্ত',
    strangerName: 'অপরিচিত',
    youLabel: 'আপনি',
    regionTagBd: 'বাংলাদেশ',
    regionTagGlobal: 'বিশ্বব্যাপী',
    sharedInterestsLabel: 'একই পছন্দ',
    privateRoomTag: 'প্রাইভেট রুম',
    typingIndicator: 'অপরিচিত লিখছেন…',
    messagePlaceholder: 'একটি মেসেজ লিখুন…',
    sendButton: 'পাঠান',
    nextButton: 'পরবর্তী',
    nextConfirmButton: 'নিশ্চিত? পরবর্তী',
    stopButton: 'থামুন',
    homeButton: 'হোম',
    reportButton: 'রিপোর্ট',
    videoCallButton: 'ভিডিও',
    endVideoButton: 'কল শেষ',
    addFriendButton: 'বন্ধু করুন',
    friendRequestedLabel: 'অনুরোধ পাঠানো হয়েছে',
    friendSavedLabel: 'সংরক্ষিত',
    incomingFriendTitle: 'বন্ধুত্বের অনুরোধ',
    incomingFriendBody: 'আপনার সাথে একটি প্রাইভেট রিকানেক্ট কোড সংরক্ষণ করতে চান।',
    acceptButton: 'গ্রহণ করুন',
    declineButton: 'বাতিল করুন',
    incomingVideoTitle: 'ভিডিও কলের আমন্ত্রণ',
    incomingVideoBody: 'অপরিচিত এই চ্যাটটি লাইভ ভিডিও কলে বদলাতে চান।',
    videoRequestSent: 'ভিডিও কলের আমন্ত্রণ পাঠানো হয়েছে। অপেক্ষা করুন…',
    sysConnected: 'আপনি এখন একজন অপরিচিতের সাথে যুক্ত। হাই বলুন!',
    sysVideoStarted: 'লাইভ ভিডিও কল শুরু হয়েছে।',
    sysVideoEnded: 'ভিডিও কল শেষ হয়েছে। টেক্সটে কথা চালিয়ে যেতে পারেন।',
    sysFriendSaved: 'বন্ধু সংরক্ষিত হয়েছে। “আপনার বন্ধুরা” তালিকায় যেকোনো সময় পাবেন।',
    partnerLeftTitle: 'অপরিচিত সংযোগ বিচ্ছিন্ন করেছেন',
    partnerLeftBody: 'এই কথোপকথনটি শেষ হয়েছে এবং বের হলেই সব মেসেজ মুছে যাবে।',
    findNewStranger: 'নতুন অপরিচিত খুঁজুন',
    connectingVideo: 'ক্যামেরা ও সংযোগ তৈরি হচ্ছে…',
    videoLiveLabel: 'লাইভ ভিডিও',
    micMute: 'মাইক মিউট করুন',
    micUnmute: 'মাইক চালু করুন',
    camOff: 'ক্যামেরা বন্ধ করুন',
    camOn: 'ক্যামেরা চালু করুন',
    flipCamera: 'ক্যামেরা বদলান',
    toggleChatPanel: 'চ্যাট',
    mediaDeniedTitle: 'ক্যামেরা বা মাইক্রোফোন পাওয়া যায়নি',
    mediaDeniedBody:
      'ব্রাউজারে ক্যামেরা ও মাইক্রোফোনের অনুমতি দিন, অথবা টেক্সট চ্যাট চালিয়ে যান।',
    retryCamera: 'আবার চেষ্টা করুন',
    continueTextOnly: 'টেক্সটে চালিয়ে যান',
    peerCameraOff: 'অপরিচিত তার ক্যামেরা বন্ধ রেখেছেন',
    waitingPeerVideo: 'অপরিচিতের ভিডিওর অপেক্ষায়…',
    friendsTitle: 'আপনার বন্ধুরা',
    friendsEmptyTitle: 'এখনো কোনো বন্ধু নেই',
    friendsEmptyBody:
      'যেকোনো চ্যাটে “বন্ধু করুন” চাপুন। দুজনই গ্রহণ করলে একটি প্রাইভেট রিকানেক্ট কোড এই ব্রাউজারে সেভ হবে।',
    friendsReconnect: 'রুমে যান',
    friendsRemove: 'মুছুন',
    friendsAliasPlaceholder: 'ডাকনাম (ঐচ্ছিক)',
    friendsSaveAlias: 'নাম সেভ করুন',
    yourAliasLabel: 'আপনার নাম',
    reportTitle: 'রিপোর্ট করুন',
    reportSubtitle: 'রিপোর্ট জমা দিলে এই চ্যাটটি সাথে সাথে বন্ধ হয়ে যাবে।',
    reportReasonLabel: 'কারণ',
    reportDetailsLabel: 'বিস্তারিত (ঐচ্ছিক)',
    reportDetailsPlaceholder: 'কী ঘটেছে সংক্ষেপে লিখুন…',
    reportSubmit: 'রিপোর্ট পাঠান',
    reportReasons: {
      harassment: 'হয়রানি বা বিদ্বেষমূলক কথা',
      inappropriate: 'অনুপযুক্ত কনটেন্ট বা আচরণ',
      spam: 'স্প্যাম, প্রতারণা বা সন্দেহজনক লিংক',
      underage: 'অপ্রাপ্তবয়স্ক সন্দেহ',
      other: 'অন্যান্য নিরাপত্তা সমস্যা',
    },
    reportSuccess: 'রিপোর্ট জমা হয়েছে। আপনাকে এই চ্যাট থেকে বিচ্ছিন্ন করা হয়েছে।',
    closeButton: 'বন্ধ করুন',
    saveButton: 'সেভ',
    connectionLost: 'সংযোগ বিচ্ছিন্ন',
    reconnecting: 'সার্ভারে পুনরায় যুক্ত হচ্ছে…',
    infoContent: {
      about: {
        title: 'টু স্ট্রেঞ্জার্স লাইভ সম্পর্কে',
        paragraphs: [
          'টু স্ট্রেঞ্জার্স লাইভ কোনো অ্যাকাউন্ট বা প্রোফাইল ছাড়াই দুজন মানুষকে মুহূর্তেই টেক্সট চ্যাট ও লাইভ ভিডিও কলের মাধ্যমে যুক্ত করে।',
          'ইংরেজি ও বাংলা ভাষায় ব্যবহারযোগ্য এই প্ল্যাটফর্মে বাংলাদেশ বা বিশ্বব্যাপী মানুষের সাথে কথা বলতে পারবেন এবং দুজনের সম্মতিতে টেক্সট থেকে সরাসরি ভিডিও কলে যেতে পারবেন।',
        ],
      },
      guidelines: {
        title: 'কমিউনিটি নিয়মাবলি',
        paragraphs: [
          'সবার প্রতি সম্মান দেখান এবং ভদ্র আচরণ বজায় রাখুন।',
          'নিরাপদ থাকুন এবং ১৮+ বয়স নিশ্চিত করুন। হয়রানি, অশ্লীল কনটেন্ট, হুমকি বা প্রতারণা সম্পূর্ণ নিষিদ্ধ।',
          'পাসওয়ার্ড, বাসার ঠিকানা, ব্যাংক তথ্য বা ব্যক্তিগত ফোন নম্বর কখনোই শেয়ার করবেন না।',
          'কেউ সীমা অতিক্রম করলে সাথে সাথে রিপোর্ট বাটনে চাপুন।',
        ],
      },
      terms: {
        title: 'ব্যবহারের শর্তাবলি',
        paragraphs: [
          'এই ওয়েবসাইট ব্যবহার করার মাধ্যমে আপনি নিশ্চিত করছেন যে আপনার বয়স কমপক্ষে ১৮ বছর এবং আপনি আমাদের নিয়মাবলি মেনে চলবেন।',
          'সব কথোপকথন বেনামি এবং অস্থায়ী। অপব্যবহার বা স্প্যাম ধরা পড়লে সংযোগ বিচ্ছিন্ন করা হতে পারে।',
        ],
      },
      privacy: {
        title: 'গোপনীয়তা ও অস্থায়ী ডেটা',
        paragraphs: [
          'চ্যাট মেসেজ শুধুমাত্র লাইভ WebSocket-এর মাধ্যমে আদান-প্রদান হয় এবং কোনো ডেটাবেসে সেভ হয় না।',
          'ভিডিও ও অডিও WebRTC-এর মাধ্যমে সরাসরি পিয়ার-টু-পিয়ারে চলে। সার্ভার শুধুমাত্র সংযোগ স্থাপনের সিগনালিং পাস করে।',
          'থিম, ভাষা, পছন্দের বিষয় এবং বন্ধুদের রিকানেক্ট কোড শুধুমাত্র আপনার নিজের ব্রাউজারে সেভ থাকে।',
        ],
      },
      contact: {
        title: 'যোগাযোগ ও মতামত',
        paragraphs: [
          'চ্যাট চলাকালীন যেকোনো সমস্যায় হেডারের রিপোর্ট বাটন ব্যবহার করুন।',
          'বাংলাদেশ ও বিশ্বের মানুষের জন্য দ্রুত ও নিরাপদ যোগাযোগের লক্ষ্যেই টু স্ট্রেঞ্জার্স লাইভ তৈরি।',
        ],
      },
    },
  },
};
