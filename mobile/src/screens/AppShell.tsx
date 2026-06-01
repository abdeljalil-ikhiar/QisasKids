import React from 'react';
import { Alert, Image, ImageBackground, ImageSourcePropType, Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, TouchableWithoutFeedback, useWindowDimensions, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppScreen, ChildProfile, ScreenName } from '../types';
import { colors, radius, shadow, space } from '../theme/tokens';
import { Button, Card, ProgressBar, SectionTitle } from '../components/ui';
import { badges, duas, prophets, quiz, storyPage, symbolText } from '../data/content';
import { api, assetUrl } from '../services/api';
import { fadeOutAndStopAudio, playAudioUrl } from '../services/audio';
import { applyReminderSettings, scheduleStoryReminder } from '../services/notifications';
import { storage } from '../services/storage';
import { queueProgress } from '../services/progressSync';

const bedtimeImage = require('../assets/images/bedtime.jpg');
const onboardingImage = require('../assets/images/night-home.jpg');
const avatarImage = require('../assets/images/avatar-companions.png');
const storyMapReferenceImage = require('../assets/images/story-map-reference.jpeg');
const quizReferenceImage = require('../assets/images/quiz-reference.jpeg');
const avatarOptions: Array<ChildProfile['avatar']> = [
  'camel',
  'lion',
  'turtle',
  'rabbit',
  'duck',
  'fox',
  'owl',
  'deer',
  'elephant',
  'butterfly',
  'crescent',
  'goldStar',
  'flower',
  'book',
  'lantern'
];
const avatarImages: Partial<Record<ChildProfile['avatar'], ImageSourcePropType>> = {
  camel: require('../assets/images/avatars/camel.png'),
  lion: require('../assets/images/avatars/lion.png'),
  turtle: require('../assets/images/avatars/turtle.png'),
  rabbit: require('../assets/images/avatars/rabbit.png'),
  duck: require('../assets/images/avatars/duck.png'),
  fox: require('../assets/images/avatars/fox.png'),
  owl: require('../assets/images/avatars/owl.png'),
  deer: require('../assets/images/avatars/deer.png'),
  elephant: require('../assets/images/avatars/elephant.png')
};
const legacyAvatarMap: Partial<Record<ChildProfile['avatar'], ChildProfile['avatar']>> = {
  moon: 'camel',
  tree: 'lion',
  boat: 'turtle',
  star: 'rabbit'
};

type ApiChildProfile = ChildProfile & { story_time?: string | null };

function normalizeChildProfile(profile: ApiChildProfile): ChildProfile {
  return {
    ...profile,
    avatar: legacyAvatarMap[profile.avatar] ?? profile.avatar,
    storyTime: profile.storyTime ?? profile.story_time ?? undefined
  };
}

export function AppShell({ app }: { app: AppScreen }) {
  const night = app.themeMode === 'night' || app.screen === 'sleep';
  return (
    <SafeAreaView style={[styles.safe, night && styles.safeNight]}>
      {app.screen !== 'onboarding' && app.screen !== 'stories' && app.screen !== 'parents' && app.screen !== 'quiz' ? (
        <View style={styles.topBar}>
          <Pressable onPress={() => app.setScreen('home')} style={styles.logo}>
            <Text style={styles.logoMark}>قصص</Text>
          </Pressable>
          <Pressable
            accessibilityRole="switch"
            accessibilityState={{ checked: night }}
            onPress={() => app.setThemeMode(night ? 'garden' : 'night')}
            style={[styles.themeToggle, night && styles.themeToggleNight]}
          >
            <Text style={styles.themeToggleText}>{night ? '☀' : '☾'}</Text>
          </Pressable>
        </View>
      ) : null}
      <View style={styles.content}>{renderScreen(app)}</View>
      {app.screen !== 'onboarding' && app.screen !== 'quiz' && app.screen !== 'stories' ? <BottomNav app={app} /> : null}
    </SafeAreaView>
  );
}

function renderScreen(app: AppScreen) {
  switch (app.screen) {
    case 'onboarding':
      return <Onboarding app={app} />;
    case 'paywall':
      return <Paywall app={app} />;
    case 'home':
      return <Home app={app} />;
    case 'stories':
      return <Stories app={app} />;
    case 'reader':
      return <Reader app={app} />;
    case 'quiz':
      return <Quiz app={app} />;
    case 'duas':
      return <Duas />;
    case 'sleep':
      return <Sleep />;
    case 'stars':
      return <Stars app={app} />;
    case 'parents':
      return <Parents app={app} />;
  }
}

type OnboardingKind =
  | 'loading'
  | 'promise'
  | 'pillars'
  | 'trust'
  | 'name'
  | 'avatar'
  | 'time'
  | 'projection'
  | 'star'
  | 'paywall'
  | 'notifications'
  | 'welcome';

function Onboarding({ app }: { app: AppScreen }) {
  const [step, setStep] = React.useState(0);
  const [name, setName] = React.useState(app.profile.name);
  const [avatar, setAvatar] = React.useState(app.profile.avatar);
  const [storyTime, setStoryTime] = React.useState(app.profile.storyTime ?? '20:30');
  const [offer, setOffer] = React.useState<'annual' | 'life' | 'month'>('annual');
  const legacySlides: Array<{ label: string; title: string; body: string; kind?: OnboardingKind }> = [
    { label: 'Chargement', title: 'Qisas Kids', body: 'Un espace doux pour apprendre, écouter et grandir.', kind: 'loading' },
    { label: 'Vision', title: "Et si l'histoire du soir devenait un trésor ?", body: 'Des récits authentiques, apaisants et pensés pour les familles.' },
    { label: 'La promesse', title: 'Zéro publicité. Zéro lien externe.', body: 'Un environnement sain, sécurisé et respectueux de la tradition.' },
    { label: 'Les 4 piliers', title: "Histoires, quiz, S'endormir et du'as", body: 'Tout le parcours éducatif tient dans quatre portes simples.', kind: 'pillars' },
    { label: 'Confiance', title: 'Des sources claires, un ton bienveillant.', body: 'Contenu préparé pour être vérifié avec le Coran, les hadiths authentiques et des références reconnues.', kind: 'trust' },
    { label: "Prénom de l'enfant", title: 'Comment s’appelle le petit explorateur ?', body: 'Son prénom personnalisera l’accueil, les étoiles et les badges.', kind: 'name' },
    { label: "Choix de l'avatar", title: 'Choisis un compagnon doux', body: 'Sélectionne l’ami illustré qui accompagnera le profil enfant.', kind: 'avatar' },
    { label: "L'heure de l'histoire", title: 'Choisis le rituel du soir', body: 'Cette heure servira aux rappels de lecture.', kind: 'time' },
    { label: 'Projection', title: 'Un chemin qui grandit mois après mois', body: 'Les histoires, quiz et badges montrent les progrès sans pression.', kind: 'projection' },
    { label: 'Première étoile', title: 'La première étoile est déjà gagnée', body: 'Les étoiles sont la seule monnaie de progression.', kind: 'star' },
    { label: 'Premium', title: 'Débloque tout le voyage', body: '25 récits, audio, quiz, mode coucher et Coin Parents complet.', kind: 'paywall' },
    { label: 'Notifications', title: "Recevoir le rappel de l'histoire ?", body: 'Un rappel doux, configurable depuis le Coin Parents.', kind: 'notifications' },
    { label: 'Bienvenue', title: `Bienvenue, ${name || 'petit explorateur'}`, body: 'Tout est prêt pour commencer le voyage.', kind: 'welcome' }
  ];
  void legacySlides;
  const slides: Array<{ label: string; title: string; body: string; kind?: OnboardingKind }> = [
    { label: 'Chargement', title: 'Qisas Al-Anbiya', body: 'Les histoires des prophètes se préparent.', kind: 'loading' },
    { label: 'Vision', title: "Et si l'histoire du soir devenait un trésor ?", body: 'À la découverte des 25 prophètes, en douceur et en sécurité.' },
    { label: 'La promesse', title: 'Un écran qui nourrit le cœur, pas qui le distrait', body: 'Un environnement sain, calme et sécurisé pour apprendre sans bruit.', kind: 'promise' },
    { label: 'Les 4 piliers', title: 'Quatre façons de grandir', body: 'Histoires, quiz, S’endormir et du’as accompagnent le quotidien.', kind: 'pillars' },
    { label: 'Confiance', title: 'Un contenu de confiance', body: 'Coran, hadiths authentiques et références reconnues, avec l’avis de familles.', kind: 'trust' },
    { label: "Prénom de l'enfant", title: 'Comment s’appelle votre explorateur ?', body: 'Son prénom personnalisera l’accueil, les étoiles et les badges.', kind: 'name' },
    { label: "Choix de l'avatar", title: `${name || 'Yusuf'}, choisis ton compagnon de voyage !`, body: 'Sélectionne l’ami illustré qui accompagnera le profil enfant.', kind: 'avatar' },
    { label: "L'heure de l'histoire", title: "À quelle heure l'histoire du soir ?", body: 'Cette heure servira au rappel doux du soir.', kind: 'time' },
    { label: 'Projection', title: `Dans 3 mois, ${name || 'Yusuf'}...`, body: 'Les prophètes découverts deviennent visibles mois après mois.', kind: 'projection' },
    { label: 'Première étoile', title: `${name || 'Yusuf'}, tu as gagné ta première étoile !`, body: 'Les étoiles font monter de niveau et débloquent des badges.', kind: 'star' },
    { label: 'Premium', title: `Offrez à ${name || 'Yusuf'} tout le voyage`, body: 'Essai gratuit 7 jours, accès complet aujourd’hui, rappel avant facturation.', kind: 'paywall' },
    { label: 'Notifications', title: "Ne manquez jamais l'histoire du soir", body: 'Rappel histoire, rappel coucher et nouveaux badges débloqués.', kind: 'notifications' },
    { label: 'Bienvenue', title: `Bienvenue, ${name || 'Yusuf'} ! Ton voyage commence`, body: 'Tout est prêt pour entrer dans Qisas.', kind: 'welcome' }
  ];
  const slide = slides[step];
  const isLast = step === slides.length - 1;
  const showValueDots = step >= 1 && step <= 4;

  React.useEffect(() => {
    if (slide.kind !== 'loading') return;
    const timeout = setTimeout(() => setStep(1), 1500);
    return () => clearTimeout(timeout);
  }, [slide.kind]);

  const finish = () => {
    const nextProfile = { ...app.profile, name: name || 'Yusuf', avatar, storyTime, stars: Math.max(app.profile.stars, 1) };
    app.setProfile(nextProfile);
    api
      .createProfile({ name: nextProfile.name, avatar: nextProfile.avatar, story_time: storyTime }, app.parentToken)
      .then((created) => app.setProfile({ ...nextProfile, id: created.id, stars: created.stars ?? nextProfile.stars, level: created.level ?? nextProfile.level }))
      .catch(() => undefined);
    storage.completeOnboarding().catch(() => undefined);
    app.setScreen('home');
  };

  return (
    <ImageBackground source={slide.kind === 'avatar' ? avatarImage : onboardingImage} style={styles.onboarding} imageStyle={styles.onboardingImage}>
      <View style={styles.onboardingShade} />
      {showValueDots ? <View style={styles.dots}>{[1, 2, 3, 4].map((index) => <View key={index} style={[styles.dot, index === step && styles.dotActive]} />)}</View> : null}
      <ScrollView contentContainerStyle={styles.onboardingPanel} showsVerticalScrollIndicator={false}>
        <Text style={styles.onboardingBrand}>Qisas Al-Anbiya</Text>
        <Text style={styles.eyebrow}>{slide.label}</Text>
        <Text style={styles.heroTitle}>{slide.title}</Text>
        <Text style={styles.heroText}>{slide.body}</Text>
        {slide.kind === 'loading' ? <LoadingSplash /> : null}
        {slide.kind === 'promise' ? <PromiseCards /> : null}
        {slide.kind === 'pillars' ? <OnboardingPillars /> : null}
        {slide.kind === 'trust' ? <TrustCards /> : null}
        {slide.kind === 'name' ? <OnboardingNameInput name={name} setName={setName} /> : null}
        {slide.kind === 'avatar' ? <AvatarChooser avatar={avatar} setAvatar={setAvatar} /> : null}
        {slide.kind === 'time' ? <StoryTimeChooser storyTime={storyTime} setStoryTime={setStoryTime} /> : null}
        {slide.kind === 'projection' ? <ProjectionPreview /> : null}
        {slide.kind === 'star' ? (
          <View style={styles.firstStar}>
            <View style={styles.firstStarHalo} />
            <Text style={styles.firstStarIcon}>⭐</Text>
            <Text style={styles.firstStarText}>+1 étoile</Text>
          </View>
        ) : null}
        {slide.kind === 'paywall' ? <PaywallContent app={app} offer={offer} setOffer={setOffer} compact /> : null}
        {slide.kind === 'notifications' ? <NotificationPreview storyTime={storyTime} /> : null}
        {slide.kind === 'welcome' ? (
          <View style={styles.welcomeAvatar}>
            <AvatarThumb avatar={avatar} size="large" />
          </View>
        ) : null}
      </ScrollView>
      <View style={styles.onboardingControls}>
        {step > 1 ? <Button title="Retour" variant="ghost" onPress={() => setStep(step - 1)} /> : null}
        {slide.kind !== 'loading' ? <Button
          title={isLast ? 'Entrer dans Qisas' : slide.kind === 'avatar' ? "C'est parti" : slide.kind === 'projection' ? `Voir le voyage de ${name || 'Yusuf'}` : slide.kind === 'star' ? 'Génial !' : slide.kind === 'paywall' ? 'Essayer 7 jours gratuitement' : slide.kind === 'notifications' ? 'Activer les rappels' : step === 1 ? 'Commencer' : 'Continuer'}
          onPress={() => {
            if (slide.kind === 'paywall') {
              api.subscribe(offer === 'life' ? 'lifetime' : offer === 'annual' ? 'annual' : 'monthly').catch(() => undefined);
              app.setHasPremium(true);
            }
            if (slide.kind === 'notifications') {
              const [hour, minute] = storyTime.split(':').map(Number);
              scheduleStoryReminder(hour, minute).catch(() => undefined);
            }
            if (isLast) finish();
            else setStep(step + 1);
          }}
        /> : null}
        {slide.kind === 'paywall' ? (
          <Pressable onPress={() => setStep(step + 1)} style={styles.guestLink}>
            <Text style={styles.guestText}>Continuer en version limitée</Text>
          </Pressable>
        ) : null}
        {slide.kind === 'notifications' ? (
          <Pressable onPress={() => setStep(step + 1)} style={styles.guestLink}>
            <Text style={styles.guestText}>Plus tard</Text>
          </Pressable>
        ) : null}
      </View>
    </ImageBackground>
  );
}

function LoadingSplash() {
  return (
    <View style={styles.loadingSplash}>
      <Text style={styles.loadingLogo}>قصص</Text>
      <Text style={styles.loadingStar}>⭐</Text>
    </View>
  );
}

function PromiseCards() {
  return (
    <View style={styles.onboardingCards}>
      <View style={styles.promiseIconsRow}>
        <View style={styles.promiseIconCard}>
          <Text style={styles.promiseIcon}>{'\uD83D\uDD17'}</Text>
          <Text style={styles.promiseSlash}>/</Text>
        </View>
        <View style={styles.promiseIconCard}>
          <Text style={styles.promiseIcon}>{'\uD83D\uDC41'}</Text>
          <Text style={styles.promiseSlash}>/</Text>
        </View>
      </View>
      {['Zero lien externe sortant', 'Contenu authentique et verifie', 'Un environnement securise'].map((item) => (
        <View key={item} style={styles.trustCard}>
          <Text style={styles.featureCheck}>{'\u2713'}</Text>
          <Text style={styles.featureText}>{item}</Text>
        </View>
      ))}
    </View>
  );
}

function OnboardingPillars() {
  return (
    <View style={styles.pillars}>
      <Pillar icon="📖" title="Histoires" desc="25 récits audio" />
      <Pillar icon="❓" title="Quiz" desc="5 questions" />
      <Pillar icon="☾" title="S'endormir" desc="sourates" night />
      <Pillar icon="🤲" title="Du'as" desc="du quotidien" />
    </View>
  );
}

function TrustCards() {
  return (
    <View style={styles.onboardingCards}>
      {['Sources authentiques', 'Aucune représentation de prophète', 'Zéro publicité', 'Suivi parent clair'].map((item) => (
        <View key={item} style={styles.trustCard}>
          <Text style={styles.featureCheck}>✓</Text>
          <Text style={styles.featureText}>{item}</Text>
        </View>
      ))}
      {['Mon fils réclame son histoire chaque soir.', 'Enfin une app saine et authentique.'].map((quote) => (
        <View key={quote} style={styles.testimonialCard}>
          <Text style={styles.testimonialStars}>★★★★★</Text>
          <Text style={styles.cardText}>« {quote} »</Text>
        </View>
      ))}
    </View>
  );
}

function OnboardingNameInput(props: { name: string; setName: (name: string) => void }) {
  return (
    <View style={styles.nameInput}>
      <Text style={styles.nameLabel}>Prénom enfant</Text>
      <TextInput value={props.name} onChangeText={props.setName} placeholder="Yusuf" style={styles.nameTextInput} />
    </View>
  );
}

function AvatarChooser(props: { avatar: AppScreen['profile']['avatar']; setAvatar: (avatar: AppScreen['profile']['avatar']) => void }) {
  return (
    <View style={styles.avatarOptions}>
      {avatarOptions.map((option) => (
        <Pressable key={option} onPress={() => props.setAvatar(option)} style={[styles.avatarOption, props.avatar === option && styles.avatarOptionSelected]}>
          <AvatarThumb avatar={option} size="large" />
        </Pressable>
      ))}
    </View>
  );
}

function AvatarThumb({ avatar, size = 'small' }: { avatar: ChildProfile['avatar']; size?: 'large' | 'medium' | 'small' }) {
  const resolvedAvatar = legacyAvatarMap[avatar] ?? avatar;
  const source = avatarImages[resolvedAvatar];
  if (source) {
    return <Image source={source} style={size === 'large' ? styles.avatarOptionImage : size === 'medium' ? styles.avatarCircleImage : styles.avatarMiniImage} />;
  }

  return <Text style={size === 'large' ? styles.avatarOptionIcon : size === 'medium' ? styles.avatarText : styles.avatarMiniText}>{symbolText[avatar]}</Text>;
}

function StoryTimeChooser(props: { storyTime: string; setStoryTime: (time: string) => void }) {
  const presets = ['19:30', '20:00', '20:30'];
  const isCustom = !presets.includes(props.storyTime);
  return (
    <View style={styles.timeGrid}>
      {presets.map((time) => (
        <Pressable key={time} onPress={() => props.setStoryTime(time)} style={[styles.timeChoice, props.storyTime === time && styles.timeChoiceSelected]}>
          <Text style={[styles.timeChoiceText, props.storyTime === time && styles.timeChoiceTextSelected]}>{time}</Text>
        </Pressable>
      ))}
      <Pressable onPress={() => props.setStoryTime('20:45')} style={[styles.timeChoice, isCustom && styles.timeChoiceSelected]}>
        <Text style={[styles.timeChoiceText, isCustom && styles.timeChoiceTextSelected]}>Autre</Text>
      </Pressable>
      {isCustom ? (
        <TextInput value={props.storyTime} onChangeText={props.setStoryTime} placeholder="20:45" keyboardType="numbers-and-punctuation" style={styles.timeCustomInput} />
      ) : null}
    </View>
  );
}

function ProjectionPreview() {
  return (
    <View style={styles.projectionBox}>
      {[0, 3, 6, 9].map((value, index) => (
        <View key={value} style={styles.projectionColumn}>
          <View style={[styles.projectionBar, { height: 22 + index * 18 }]} />
          <Text style={styles.projectionLabel}>{value}</Text>
        </View>
      ))}
      <Text style={styles.projectionCaption}>prophètes découverts</Text>
    </View>
  );
}

function NotificationPreview({ storyTime }: { storyTime: string }) {
  return (
    <Card style={styles.notificationPreviewCard}>
      <Text style={styles.notificationBell}>{'\uD83D\uDD14'}</Text>
      <Text style={styles.cardTitle}>Ne manquez jamais l'histoire du soir</Text>
      <Text style={styles.cardText}>Rappel histoire a {storyTime}</Text>
      <Text style={styles.cardText}>Rappel coucher · nouveaux badges debloques</Text>
    </Card>
  );
}

function Paywall({ app }: { app: AppScreen }) {
  const [offer, setOffer] = React.useState<'annual' | 'life' | 'month'>('annual');
  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <PaywallContent app={app} offer={offer} setOffer={setOffer} />
      <Button
        title="Essayer 7 jours gratuitement"
        onPress={() => {
          storage.completeOnboarding().catch(() => undefined);
          api.subscribe(offer === 'life' ? 'lifetime' : offer === 'annual' ? 'annual' : 'monthly').catch(() => undefined);
          app.setHasPremium(true);
          scheduleStoryReminder().catch(() => undefined);
          app.setScreen('home');
        }}
      />
      <Button
        title="Continuer en version limitee"
        variant="ghost"
        onPress={() => {
          storage.completeOnboarding().catch(() => undefined);
          app.setScreen('home');
        }}
      />
    </ScrollView>
  );
}

function PaywallContent(props: { app: AppScreen; offer: 'annual' | 'life' | 'month'; setOffer: (offer: 'annual' | 'life' | 'month') => void; compact?: boolean }) {
  const offers = [
    { key: 'annual' as const, badge: 'LE PLUS CHOISI -40%', title: 'Annuel', desc: 'Le voyage complet, le meilleur prix', was: '59,99 EUR', price: '35,99 EUR/an' },
    { key: 'month' as const, badge: '', title: 'Mensuel', desc: 'Sans engagement', was: '', price: '5 EUR/mois' },
    { key: 'life' as const, badge: 'ACHAT UNIQUE', title: 'Acces a vie', desc: 'Un paiement, tous les profils enfants', was: '145 EUR', price: '69,99 EUR' }
  ];

  return (
    <View style={props.compact ? styles.paywallCompact : undefined}>
      <Text style={styles.eyebrow}>Premium</Text>
      <Text style={styles.heroTitle}>Offrez a {props.app.profile.name} tout le voyage</Text>
      <Text style={styles.heroText}>25 recits, quiz, mode S'endormir, du'as et Coin Parents complet. Essai gratuit 7 jours.</Text>
      <View style={styles.paywallFeatures}>
        {['25 recits en audio', 'Tous les quiz', "Mode S'endormir", "Toutes les du'as", 'Coin Parents complet'].map((feature) => (
          <View key={feature} style={styles.paywallFeature}>
            <Text style={styles.featureCheck}>{'\u2713'}</Text>
            <Text style={styles.featureText}>{feature}</Text>
          </View>
        ))}
      </View>
      {offers.map((offer) => (
        <Pressable key={offer.key} onPress={() => props.setOffer(offer.key)} style={[styles.offerCard, offer.key === 'annual' && styles.offerAnnualCard, props.offer === offer.key && styles.offerSelected]}>
          <View style={styles.offerCopy}>
            {offer.badge ? <Text style={[styles.offerBadge, offer.key === 'annual' && styles.offerAnnualBadge]}>{offer.badge}</Text> : null}
            <Text style={styles.offerTitle}>{offer.title}</Text>
            <Text style={styles.offerDesc}>{offer.desc}</Text>
          </View>
          <View style={styles.offerPriceBox}>
            {offer.was ? <Text style={styles.offerWas}>{offer.was}</Text> : null}
            <Text style={styles.offerPrice}>{offer.price}</Text>
          </View>
        </Pressable>
      ))}
      <View style={styles.paywallTimeline}>
        {[['Aujourd\'hui', 'Acces complet'], ['J5', 'Rappel avant fin'], ['J7', 'Facturation']].map(([day, label], index) => (
          <View key={day} style={styles.timelineStep}>
            <View style={styles.timelineDot}><Text style={styles.timelineDotText}>{index + 1}</Text></View>
            <Text style={styles.timelineDay}>{day}</Text>
            <Text style={styles.timelineLabel}>{label}</Text>
          </View>
        ))}
      </View>
      <Text style={styles.restoreText}>Restaurer mes achats</Text>
    </View>
  );
}

function Home({ app }: { app: AppScreen }) {
  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <View style={styles.homeHeader}>
        <View style={styles.avatarCircle}>
          <AvatarThumb avatar={app.profile.avatar} size="medium" />
        </View>
        <View>
          <Text style={styles.eyebrow}>Assalamou Alaykoum</Text>
          <Text style={styles.homeName}>{app.profile.name}</Text>
        </View>
      </View>
      <View style={styles.pillars}>
        <Pillar icon="📖" title="Histoires" desc="6 prophètes" onPress={() => app.setScreen('stories')} />
        <Pillar icon="❓" title="Quiz" desc="Teste-toi" onPress={() => app.setScreen('quiz')} />
        <Pillar icon="☾" title="S'endormir" desc="sourates" night onPress={() => app.setScreen('sleep')} />
        <Pillar icon="🤲" title="Du'as" desc="du quotidien" onPress={() => app.setScreen('duas')} />
      </View>
      <Card>
        <Text style={styles.cardTitle}>Aujourd'hui</Text>
        <Text style={styles.cardText}>Continue l'histoire de Nouh puis débloque le badge suivant.</Text>
        <Button title="Reprendre la lecture" onPress={() => app.setScreen('reader')} variant="sage" />
      </Card>
      <Pressable onPress={() => app.setScreen('parents')} style={styles.parentsLink}>
        <Text style={styles.parentsLinkText}>Coin Parents</Text>
      </Pressable>
    </ScrollView>
  );
}

function Pillar(props: { icon: string; title: string; desc: string; night?: boolean; onPress?: () => void }) {
  const content = (
    <>
      <Text style={[styles.pillarIcon, props.night && styles.pillarIconNight]}>{props.icon}</Text>
      <Text style={[styles.pillarTitle, props.night && styles.pillarTextNight]}>{props.title}</Text>
      <Text style={[styles.pillarDesc, props.night && styles.pillarDescNight]}>{props.desc}</Text>
    </>
  );
  if (!props.onPress) {
    return <View style={[styles.pillar, props.night && styles.pillarNight]}>{content}</View>;
  }
  return (
    <Pressable onPress={props.onPress} style={[styles.pillar, props.night && styles.pillarNight]}>
      {content}
    </Pressable>
  );
}

function Stories({ app }: { app: AppScreen }) {
  const [items, setItems] = React.useState(prophets);
  const visibleItems = items.slice(0, 6);

  React.useEffect(() => {
    api
      .catalog()
      .then((payload) => {
        setItems(
          payload.prophets.map((prophet, index) => ({
            ...prophet,
            status: (prophet.is_premium && !app.hasPremium ? 'locked' : index < 2 ? 'done' : index === 2 ? 'current' : 'locked') as 'done' | 'current' | 'locked',
            readingMinutes: prophet.reading_minutes ?? prophet.story?.reading_minutes ?? 5
          }))
        );
      })
      .catch(() => undefined);
  }, [app.hasPremium]);

  const openProphet = (index: number) => {
    const prophet = visibleItems[index];
    if (!prophet || prophet.status === 'locked') {
      app.setScreen('paywall');
      return;
    }
    app.setSelectedProphetId(prophet.id);
    app.setScreen('reader');
  };

  return (
    <View style={styles.storyReferenceScreen}>
      <Image source={storyMapReferenceImage} style={styles.storyReferenceImage} resizeMode="stretch" />
      <Pressable accessibilityLabel="Retour accueil" onPress={() => app.setScreen('home')} style={[styles.storyTapZone, styles.storyTapBack]} />
      <Pressable accessibilityLabel="Recherche" onPress={() => Alert.alert('Recherche', 'La recherche arrive bientôt.')} style={[styles.storyTapZone, styles.storyTapSearch]} />
      <Pressable accessibilityLabel="Adam" onPress={() => openProphet(0)} style={[styles.storyTapZone, styles.storyTapAdam]} />
      <Pressable accessibilityLabel="Nouh" onPress={() => openProphet(1)} style={[styles.storyTapZone, styles.storyTapNouh]} />
      <Pressable accessibilityLabel="Ibrahim" onPress={() => openProphet(2)} style={[styles.storyTapZone, styles.storyTapIbrahim]} />
      <Pressable accessibilityLabel="Moussa verrouillé" onPress={() => openProphet(3)} style={[styles.storyTapZone, styles.storyTapMoussa]} />
      <Pressable accessibilityLabel="Issa verrouillé" onPress={() => openProphet(4)} style={[styles.storyTapZone, styles.storyTapIssa]} />
      <Pressable accessibilityLabel="Mohammed verrouillé" onPress={() => openProphet(5)} style={[styles.storyTapZone, styles.storyTapMohammed]} />
      <Pressable accessibilityLabel="Accueil" onPress={() => app.setScreen('home')} style={[styles.storyTapZone, styles.storyTapNavHome]} />
      <Pressable accessibilityLabel="Histoires" onPress={() => app.setScreen('stories')} style={[styles.storyTapZone, styles.storyTapNavStories]} />
      <Pressable accessibilityLabel="Dormir" onPress={() => app.setScreen('sleep')} style={[styles.storyTapZone, styles.storyTapNavSleep]} />
      <Pressable accessibilityLabel="Étoiles" onPress={() => app.setScreen('stars')} style={[styles.storyTapZone, styles.storyTapNavStars]} />
    </View>
  );
}

function Reader({ app }: { app: AppScreen }) {
  const fallbackPages = React.useMemo(() => [{ page: storyPage.page, body: storyPage.body, audioDuration: storyPage.audioDuration, audioUrl: storyPage.audioUrl ?? null }], []);
  const [story, setStory] = React.useState({ prophetId: storyPage.prophetId as string | number, prophetName: 'Nouh', title: storyPage.title, pages: fallbackPages });
  const [pageIndex, setPageIndex] = React.useState(0);
  const [loading, setLoading] = React.useState(false);
  const currentPage = story.pages[pageIndex] ?? story.pages[0];

  React.useEffect(() => {
    let mounted = true;
    setLoading(true);
    api
      .story(app.selectedProphetId)
      .then((payload) => {
        if (!mounted) return;
        const pages = payload.story?.pages ?? [];
        setPageIndex(0);
        setStory({
          prophetId: payload.id,
          prophetName: payload.name,
          title: payload.story?.title ?? `Histoire de ${payload.name}`,
          pages: pages.length
            ? pages.map((page) => ({ page: page.page_number, body: page.body, audioDuration: page.audio_duration ?? storyPage.audioDuration, audioUrl: page.audio_url ?? payload.story?.audio_url ?? null }))
            : [{ page: 1, body: payload.story?.summary ?? storyPage.body, audioDuration: storyPage.audioDuration, audioUrl: payload.story?.audio_url ?? null }]
        });
      })
      .catch(() => undefined)
      .finally(() => mounted && setLoading(false));
    return () => {
      mounted = false;
    };
  }, [app.selectedProphetId]);

  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <SectionTitle title={story.title} subtitle={`Histoire de ${story.prophetName} · page ${currentPage.page} / ${story.pages.length}`} />
      <Card style={styles.readerCard}>
        <Text style={styles.readerSymbol}>⛵</Text>
        <Text style={styles.storyText}>{loading ? 'Chargement de l’histoire...' : currentPage.body}</Text>
        <Pressable onPress={() => playAudioUrl(currentPage.audioUrl)} style={[styles.audioButton, !currentPage.audioUrl && styles.audioButtonDisabled]}>
          <Text style={styles.audioText}>{currentPage.audioUrl ? '▶' : 'Audio bientôt'} Écouter l'histoire · {currentPage.audioDuration}</Text>
        </Pressable>
      </Card>
      <View style={styles.row}>
        <Button title={pageIndex > 0 ? 'Page précédente' : 'Parcours'} variant="ghost" onPress={() => (pageIndex > 0 ? setPageIndex(pageIndex - 1) : app.setScreen('stories'))} />
        <Button
          title={pageIndex + 1 < story.pages.length ? 'Page suivante' : "J'ai fini"}
          onPress={() => {
            if (pageIndex + 1 < story.pages.length) {
              setPageIndex(pageIndex + 1);
              return;
            }
            if (app.profile.id && typeof story.prophetId === 'number') {
              api
                .completeStory(app.profile.id, story.prophetId, app.parentToken)
                .then((payload) => app.setProfile(normalizeChildProfile(payload.profile)))
                .catch(() => queueProgress({ kind: 'story', profileId: app.profile.id!, prophetId: story.prophetId as number, token: app.parentToken }));
            }
            app.setScreen('quiz');
          }}
        />
      </View>
    </ScrollView>
  );
}

function Quiz({ app }: { app: AppScreen }) {
  const { width, height } = useWindowDimensions();
  const [selected, setSelected] = React.useState<number | null>(null);
  const [questionIndex, setQuestionIndex] = React.useState(0);
  const [score, setScore] = React.useState(0);
  const [questions, setQuestions] = React.useState(quiz);
  const [prophetId, setProphetId] = React.useState<string | number>(app.selectedProphetId);
  const question = questions[questionIndex] ?? quiz[0];
  const isCorrect = selected === question.answerIndex;
  const trueIndex = question.choices.findIndex((choice) => /vrai|true/i.test(choice));
  const falseIndex = question.choices.findIndex((choice) => /faux|false/i.test(choice));
  const isTrueFalse = trueIndex !== -1 && falseIndex !== -1;
  const compact = height < 780 || width < 380;
  const tiny = height < 700 || width < 350;
  const quizScale = Math.min(1, Math.max(0.78, width / 390, height / 844));
  const buttonSize = Math.round((tiny ? 82 : compact ? 92 : 106) * quizScale);

  const finishQuestion = (answerIndex = selected) => {
    if (answerIndex === null) return;
    const nextScore = score + (answerIndex === question.answerIndex ? 1 : 0);
    if (questionIndex + 1 < questions.length) {
      setScore(nextScore);
      setQuestionIndex(questionIndex + 1);
      setSelected(null);
      return;
    }
    const normalizedScore = Math.round((nextScore / Math.max(questions.length, 1)) * 5);
    if (app.profile.id && typeof prophetId === 'number') {
      api
        .completeQuiz(app.profile.id, prophetId, normalizedScore, app.parentToken)
        .then((payload) => app.setProfile(normalizeChildProfile(payload.profile)))
        .catch(() => queueProgress({ kind: 'quiz', profileId: app.profile.id!, prophetId, quizScore: normalizedScore, token: app.parentToken }));
    }
    app.setProfile({ ...app.profile, stars: app.profile.stars + Math.max(2, normalizedScore) });
    app.setScreen('stars');
  };

  const answerReferenceQuiz = (answerIndex: number) => {
    setSelected(answerIndex);
    setTimeout(() => finishQuestion(answerIndex), 180);
  };

  React.useEffect(() => {
    let mounted = true;
    api
      .story(app.selectedProphetId)
      .then((payload) => {
        if (!mounted) return;
        const apiQuestions =
          payload.quizzes?.flatMap((item) =>
            (item.questions ?? []).sort((a, b) => a.sort_order - b.sort_order).map((apiQuestion) => ({ prompt: apiQuestion.prompt, choices: apiQuestion.choices, answerIndex: apiQuestion.answer_index }))
          ) ?? [];
        setProphetId(payload.id);
        setQuestionIndex(0);
        setScore(0);
        setSelected(null);
        setQuestions(apiQuestions.length ? apiQuestions : quiz);
      })
      .catch(() => undefined);
    return () => {
      mounted = false;
    };
  }, [app.selectedProphetId]);

  if (isTrueFalse) {
    return (
      <View style={styles.quizReferenceScreen}>
        <Image source={quizReferenceImage} style={styles.quizReferenceImage} resizeMode="stretch" />
        <Pressable accessibilityLabel="Réponse faux" onPress={() => answerReferenceQuiz(falseIndex)} style={[styles.quizReferenceTap, styles.quizReferenceFalse]} />
        <Pressable accessibilityLabel="Réponse vrai" onPress={() => answerReferenceQuiz(trueIndex)} style={[styles.quizReferenceTap, styles.quizReferenceTrue]} />
      </View>
    );
  }

  return (
    <LinearGradient
      colors={['#FFF9EF', '#F8EBD8', '#FFF7EA']}
      locations={[0, 0.56, 1]}
      style={[
        styles.quizScreen,
        {
          paddingHorizontal: compact ? 24 : 42,
          paddingTop: tiny ? 42 : compact ? 54 : 72,
          paddingBottom: tiny ? 20 : 32
        }
      ]}
    >
      <View style={[styles.quizWatercolor, styles.quizWatercolorTop]} />
      <View style={[styles.quizWatercolor, styles.quizWatercolorMiddle]} />
      <View style={[styles.quizWatercolor, styles.quizWatercolorBottom]} />
      <View style={styles.quizGoldDustLeft} />
      <View style={styles.quizGoldDustRight} />
      <ScrollView style={styles.quizScroll} contentContainerStyle={styles.quizScrollContent} showsVerticalScrollIndicator={false}>
        <Text style={[styles.quizLogo, { fontSize: tiny ? 31 : compact ? 35 : 39, lineHeight: tiny ? 38 : compact ? 42 : 47, marginTop: tiny ? 22 : compact ? 36 : 54, marginBottom: tiny ? 42 : compact ? 62 : 94 }]}>Qisas Kids</Text>
        <View style={[styles.quizCard, { minHeight: tiny ? 290 : compact ? 326 : 384, paddingHorizontal: compact ? 20 : 28, paddingTop: tiny ? 72 : 90, paddingBottom: tiny ? 42 : 68 }]}>
          <Text style={[styles.quizTypePill, { top: tiny ? 22 : 32, fontSize: tiny ? 18 : compact ? 21 : 24, lineHeight: tiny ? 24 : compact ? 27 : 30, paddingHorizontal: tiny ? 20 : 28 }]}>{isTrueFalse ? 'Vrai ou Faux ?' : `Question ${questionIndex + 1} / ${Math.max(questions.length, 1)}`}</Text>
          <Text style={[styles.quizPromptLarge, { fontSize: tiny ? 25 : compact ? 29 : 34, lineHeight: tiny ? 36 : compact ? 41 : 48 }]}>{question.prompt}</Text>
          <Text style={styles.quizDecor}>{'\u2605 \u263e'}</Text>
        </View>
        {isTrueFalse ? (
          <View style={[styles.quizBooleanRow, { marginTop: tiny ? 42 : compact ? 68 : 106, paddingHorizontal: tiny ? 32 : compact ? 40 : 42 }]}>
            <Pressable onPress={() => setSelected(falseIndex)} style={[styles.quizRoundButton, { width: buttonSize, height: buttonSize, borderRadius: buttonSize / 2 }, styles.quizFalseButton, selected === falseIndex && styles.quizSelectedButton]}>
              <Text style={[styles.quizRoundText, { fontSize: Math.round(buttonSize * 0.63), lineHeight: Math.round(buttonSize * 0.73) }]}>{'\u00d7'}</Text>
            </Pressable>
            <Pressable onPress={() => setSelected(trueIndex)} style={[styles.quizRoundButton, { width: buttonSize, height: buttonSize, borderRadius: buttonSize / 2 }, styles.quizTrueButton, selected === trueIndex && styles.quizSelectedButton]}>
              <Text style={[styles.quizRoundText, { fontSize: Math.round(buttonSize * 0.63), lineHeight: Math.round(buttonSize * 0.73) }]}>{'\u2713'}</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.quizChoicesPanel}>
            {question.choices.map((choice, index) => (
              <Pressable key={choice} onPress={() => setSelected(index)} style={[styles.choice, selected === index && (index === question.answerIndex ? styles.choiceOk : styles.choiceBad)]}>
                <Text style={styles.choiceLetter}>{String.fromCharCode(65 + index)}</Text>
                <Text style={styles.choiceText}>{choice}</Text>
              </Pressable>
            ))}
          </View>
        )}
        {selected !== null ? (
          <View style={[styles.quizFeedback, tiny && styles.quizFeedbackCompact]}>
            <Text style={styles.quizFeedbackText}>{isCorrect ? 'Bravo !' : 'Essaie encore doucement'}</Text>
            <Pressable onPress={() => finishQuestion()} style={styles.quizNextButton}>
              <Text style={styles.quizNextText}>{questionIndex + 1 < questions.length ? 'Question suivante' : `Terminer - ${score + (isCorrect ? 1 : 0)} / ${questions.length}`}</Text>
            </Pressable>
          </View>
        ) : null}
      </ScrollView>
      <View style={styles.quizHomeIndicator} />
    </LinearGradient>
  );
}

function Duas() {
  const [items, setItems] = React.useState<Array<{ title: string; arabic: string; transliteration: string; translation?: string; symbol: string; symbol_url?: string | null }>>(duas);
  React.useEffect(() => {
    api
      .duas()
      .then((payload) => setItems(payload.duas.map((dua) => ({ title: dua.title, arabic: dua.arabic, transliteration: dua.transliteration, translation: dua.translation, symbol: dua.symbol, symbol_url: dua.symbol_url }))))
      .catch(() => undefined);
  }, []);
  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <SectionTitle title="Mes Du'as" subtitle="Invocations du quotidien" />
      {items.map((dua) => (
        <Card key={dua.title} style={styles.duaCard}>
          {assetUrl(dua.symbol_url) ? <Image source={{ uri: assetUrl(dua.symbol_url)! }} style={styles.duaSymbolImage} /> : <Text style={styles.duaSymbol}>{symbolText[dua.symbol]}</Text>}
          <View style={styles.duaBody}>
            <Text style={styles.cardTitle}>{dua.title}</Text>
            <Text style={styles.arabic}>{dua.arabic}</Text>
            <Text style={styles.cardText}>{dua.transliteration}</Text>
            {dua.translation ? <Text style={styles.cardText}>{dua.translation}</Text> : null}
          </View>
          <Text style={styles.playRound}>▶</Text>
        </Card>
      ))}
    </ScrollView>
  );
}

function Sleep() {
  const [sleepData, setSleepData] = React.useState<{ surahs: Array<{ title: string; number: number }>; reciters: string[]; timers: number[]; ambiences?: unknown[] } | null>(null);
  const [timer, setTimer] = React.useState(10);
  const [reciter, setReciter] = React.useState('Reciteur 1');
  const [timerRunning, setTimerRunning] = React.useState(false);
  React.useEffect(() => {
    api.sleep().then(setSleepData).catch(() => undefined);
  }, []);
  React.useEffect(() => {
    if (!timerRunning) return undefined;
    const timeout = setTimeout(() => {
      fadeOutAndStopAudio().catch(() => undefined);
      setTimerRunning(false);
    }, timer * 60 * 1000);
    return () => clearTimeout(timeout);
  }, [timer, timerRunning]);
  return (
    <ImageBackground source={bedtimeImage} style={styles.sleepBg} imageStyle={styles.sleepImage}>
      <ScrollView contentContainerStyle={styles.sleepScroll}>
        <Text style={styles.sleepEyebrow}>Mode Nuit étoilée</Text>
        <Text style={styles.sleepTitle}>S'endormir en douceur</Text>
        <Text style={styles.sleepText}>Sourates protectrices, du'as apaisantes et sons calmes.</Text>
        <Card style={styles.sleepCard}>
          <Text style={styles.sleepCardTitle}>Lecture du soir</Text>
          <Text style={styles.sleepCardText}>{(sleepData?.surahs ?? [{ title: 'Al-Falaq', number: 113 }, { title: 'An-Nas', number: 114 }, { title: 'Al-Ikhlas', number: 112 }]).map((surah) => surah.title).join(' · ')}</Text>
          <ProgressBar value={35} night />
        </Card>
        <View style={styles.timeGrid}>
          {(sleepData?.reciters ?? ['Reciteur 1', 'Reciteur 2', 'Reciteur 3']).map((item) => (
            <Pressable key={item} onPress={() => setReciter(item)} style={[styles.timeChoice, reciter === item && styles.timeChoiceSelected]}>
              <Text style={[styles.timeChoiceText, reciter === item && styles.timeChoiceTextSelected]}>{item}</Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.row}>
          {(sleepData?.timers ?? [5, 10, 30]).map((item) => (
            <Button key={item} title={`${item} min`} variant={timer === item ? 'sage' : 'ghost'} onPress={() => setTimer(item)} />
          ))}
        </View>
        <Button title={timerRunning ? `Minuteur actif · ${timer} min` : 'Lancer le minuteur'} onPress={() => setTimerRunning(true)} />
        <Button title="Arrêter doucement" variant="ghost" onPress={() => fadeOutAndStopAudio().then(() => setTimerRunning(false)).catch(() => undefined)} />
      </ScrollView>
    </ImageBackground>
  );
}

function Stars({ app }: { app: AppScreen }) {
  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <SectionTitle title={`Profil de ${app.profile.name}`} subtitle={`${app.profile.stars} / 40 étoiles · ${app.profile.level}`} />
      <ProgressBar value={60} />
      <View style={styles.badgesGrid}>
        {badges.map((badge) => (
          <Card key={badge.title} style={[styles.badgeCard, !badge.unlocked && styles.lockedBadge]}>
            <Text style={styles.badgeSymbol}>{symbolText[badge.symbol]}</Text>
            <Text style={styles.badgeName}>{badge.title}</Text>
          </Card>
        ))}
      </View>
    </ScrollView>
  );
}

function Parents({ app }: { app: AppScreen }) {
  const [unlocked, setUnlocked] = React.useState(false);
  const [pin, setPin] = React.useState('');
  const [parentPin, setParentPin] = React.useState<string | null>(null);
  const [pinError, setPinError] = React.useState('');
  const [authMode, setAuthMode] = React.useState<'login' | 'register'>('register');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [profiles, setProfiles] = React.useState<ChildProfile[]>([]);
  const [childName, setChildName] = React.useState('');
  const [childAvatar, setChildAvatar] = React.useState<ChildProfile['avatar']>('camel');
  const [childStoryTime, setChildStoryTime] = React.useState('20:30');
  const [screenLimit, setScreenLimit] = React.useState('30');
  const [storyReminder, setStoryReminder] = React.useState(app.profile.storyTime ?? '20:30');
  const [preferredReciter, setPreferredReciter] = React.useState('Reciteur 1');
  const [settingsPin, setSettingsPin] = React.useState('');
  const [windowFrom, setWindowFrom] = React.useState('17:00');
  const [windowTo, setWindowTo] = React.useState('21:00');
  const [notifications, setNotifications] = React.useState({ story_reminder: true, sleep_reminder: true, badge_unlocked: true });
  const [parentMessage, setParentMessage] = React.useState('');
  const [activeParentTab, setActiveParentTab] = React.useState<'progress' | 'children' | 'settings' | 'account'>('progress');
  const [selectedProfileId, setSelectedProfileId] = React.useState<number | null>(app.profile.id ?? null);
  const [editingProfileId, setEditingProfileId] = React.useState<number | string | null>(null);
  const [confirmPin, setConfirmPin] = React.useState('');
  const [dashboard, setDashboard] = React.useState<{
    profile?: ChildProfile;
    stats: { stories_read: number; quiz_success: number; stars: number; weekly_minutes: number[] };
    recent_badges?: Array<{ title: string; symbol: string }>;
    settings: {
      screen_limit_minutes: number;
      story_reminder: string;
      preferred_reciter: string;
      notification_preferences?: Record<string, boolean>;
      allowed_time_windows?: Array<{ from: string; to: string }>;
    };
  } | null>(null);
  const [dashboardLoading, setDashboardLoading] = React.useState(false);
  const [dashboardError, setDashboardError] = React.useState('');
  const loadParentDashboard = React.useCallback(() => {
    const profileId = selectedProfileId ?? app.profile.id;
    if (!unlocked || !profileId) return;
    setDashboardLoading(true);
    setDashboardError('');
    api
      .parentDashboard(profileId, app.parentToken)
      .then((payload) => {
        setDashboard(payload);
        if (payload.profile && payload.profile.id === app.profile.id) {
          app.setProfile(normalizeChildProfile(payload.profile));
        }
      })
      .catch(() => setDashboardError('Impossible de charger le suivi. Vérifie que le backend est allumé.'))
      .finally(() => setDashboardLoading(false));
  }, [unlocked, selectedProfileId, app.profile.id, app.parentToken, app.setProfile]);
  React.useEffect(() => {
    storage.loadParentPin().then(setParentPin).catch(() => undefined);
    loadParentDashboard();
    if (unlocked) api.profiles(app.parentToken).then((payload) => setProfiles(payload.profiles.map(normalizeChildProfile))).catch(() => undefined);
  }, [unlocked, selectedProfileId, app.profile.id, app.parentToken, loadParentDashboard]);
  React.useEffect(() => {
    if (!dashboard) return;
    setScreenLimit(String(dashboard.settings.screen_limit_minutes ?? 30));
    setStoryReminder(dashboard.settings.story_reminder ?? app.profile.storyTime ?? '20:30');
    setPreferredReciter(dashboard.settings.preferred_reciter ?? 'Reciteur 1');
    setNotifications({
      story_reminder: dashboard.settings.notification_preferences?.story_reminder ?? true,
      sleep_reminder: dashboard.settings.notification_preferences?.sleep_reminder ?? true,
      badge_unlocked: dashboard.settings.notification_preferences?.badge_unlocked ?? true
    });
    setWindowFrom(dashboard.settings.allowed_time_windows?.[0]?.from ?? '17:00');
    setWindowTo(dashboard.settings.allowed_time_windows?.[0]?.to ?? '21:00');
  }, [dashboard, app.profile.storyTime]);
  React.useEffect(() => {
    if (unlocked && !app.parent) setActiveParentTab('account');
  }, [unlocked, app.parent]);
  const requiresParentAccount = unlocked && !app.parent;
  const parentTabs = requiresParentAccount
    ? ([['account', 'Compte']] as const)
    : ([
        ['progress', 'Progrès'],
        ['children', 'Enfants'],
        ['settings', 'Réglages'],
        ['account', 'Compte']
      ] as const);

  if (!unlocked) {
    return (
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.keyboardRoot}>
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.pinScreen}>
            <Text style={styles.pinIcon}>🔒</Text>
            <Text style={styles.heroTitle}>Coin Parents</Text>
            <Text style={styles.heroText}>{parentPin ? 'Entre ton code à 4 chiffres' : 'Crée un code parent à 4 chiffres'}</Text>
            <TextInput
              accessibilityLabel="Code parent"
              keyboardType="number-pad"
              maxLength={4}
              secureTextEntry
              value={pin}
              onChangeText={(value) => {
                setPin(value.replace(/\D/g, '').slice(0, 4));
                setPinError('');
              }}
              onSubmitEditing={Keyboard.dismiss}
              style={styles.pinInput}
            />
            <View style={styles.pinDots}>{[0, 1, 2, 3].map((index) => <View key={index} style={index < pin.length ? styles.pinDotFilled : styles.pinDot} />)}</View>
            {pinError ? <Text style={styles.pinError}>{pinError}</Text> : null}
            <Button
              title={parentPin ? 'Déverrouiller' : 'Créer le code'}
              onPress={() => {
                if (pin.length !== 4) {
                  setPinError('Entre 4 chiffres');
                  return;
                }
                if (!parentPin) {
                  storage.saveParentPin(pin).catch(() => undefined);
                  setParentPin(pin);
                  setUnlocked(true);
                  return;
                }
                pin === parentPin ? setUnlocked(true) : setPinError('Code incorrect');
              }}
            />
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    );
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.keyboardRoot}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
    <ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={styles.parentScroll}>
      <View style={styles.parentsTop}>
        <Text style={styles.parentsTopTitle}>Coin Parents</Text>
        </View>
      {requiresParentAccount ? (
      <View style={styles.parentsContent}>
        <Text style={styles.parentsTitle}>Compte parent</Text>
        <Text style={styles.parentsSub}>Crée ou connecte ton compte pour accéder au suivi</Text>
      </View>
      ) : (
      <View style={styles.parentsContent}>
        <Text style={styles.parentsTitle}>Les progrès de {app.profile.name}</Text>
        <Text style={styles.parentsSub}>Cette semaine</Text>
        <View style={styles.childSelector}>
          {(profiles.length ? profiles : [app.profile]).map((profile) => (
            <Pressable
              key={profile.id ?? profile.name}
              onPress={() => {
                setSelectedProfileId(profile.id ?? null);
                app.setProfile(profile);
              }}
              style={[styles.childChip, (selectedProfileId ?? app.profile.id) === profile.id && styles.childChipActive]}
            >
              <Text style={[styles.childChipText, (selectedProfileId ?? app.profile.id) === profile.id && styles.childChipTextActive]}>{profile.name}</Text>
            </Pressable>
          ))}
        </View>
      <View style={styles.statsRow}>
        <View style={styles.parentStatCard}>
          <Text style={styles.parentStatIcon}>□</Text>
          <Text style={styles.statValue}>{dashboard?.stats.stories_read ?? 0}</Text>
          <Text style={styles.parentStatLabel}>Histoires lues</Text>
        </View>
        <View style={styles.parentStatCard}>
          <Text style={styles.parentStatIcon}>✓</Text>
          <Text style={styles.statValue}>{dashboard?.stats.quiz_success ?? 0}</Text>
          <Text style={styles.parentStatLabel}>Quiz réussis</Text>
        </View>
      </View>
      {dashboardLoading ? <Text style={styles.parentHelper}>Chargement du suivi...</Text> : null}
      {dashboardError ? <Text style={styles.parentMessage}>{dashboardError}</Text> : null}
      <ParentProgressChart values={dashboard?.stats.weekly_minutes ?? []} />
      <ParentRecentBadges items={dashboard?.recent_badges} />
      </View>
      )}
      <View style={styles.parentsAdminBlocks}>
      <View style={styles.parentTabs}>
        {parentTabs.map(([key, label]) => (
          <Pressable key={key} onPress={() => setActiveParentTab(key as typeof activeParentTab)} style={[styles.parentTab, activeParentTab === key && styles.parentTabActive]}>
            <Text style={[styles.parentTabText, activeParentTab === key && styles.parentTabTextActive]}>{label}</Text>
          </Pressable>
        ))}
      </View>
      {activeParentTab === 'account' ? (
      <Card>
        <Text style={styles.cardTitle}>Compte parent</Text>
        {app.parent ? (
          <View style={styles.authBox}>
            <Text style={styles.cardText}>{app.parent.name} · {app.parent.email}</Text>
            <Button
              title="Déconnexion parent"
              variant="ghost"
              onPress={() => {
                app.setParent?.(null);
                app.setParentToken?.(null);
                setProfiles([]);
                setParentMessage('Compte parent déconnecté');
              }}
            />
          </View>
        ) : (
          <View style={styles.authBox}>
            <View style={styles.row}>
              <Button title="Créer" variant={authMode === 'register' ? 'sage' : 'ghost'} onPress={() => setAuthMode('register')} />
              <Button title="Login" variant={authMode === 'login' ? 'sage' : 'ghost'} onPress={() => setAuthMode('login')} />
            </View>
            <TextInput value={email} onChangeText={setEmail} placeholder="Email parent" autoCapitalize="none" keyboardType="email-address" returnKeyType="next" style={styles.parentInput} />
            <TextInput value={password} onChangeText={setPassword} placeholder="Mot de passe" secureTextEntry returnKeyType="done" onSubmitEditing={Keyboard.dismiss} style={styles.parentInput} />
            <Button
              title={authMode === 'register' ? 'Créer compte parent' : 'Se connecter'}
              onPress={() => {
                const cleanEmail = email.trim().toLowerCase();
                if (!cleanEmail.includes('@')) {
                  setParentMessage('Entre un email valide');
                  return;
                }
                if (password.length < 8) {
                  setParentMessage('Mot de passe: 8 caractères minimum');
                  return;
                }
                const action = authMode === 'register'
                  ? api.registerParent({ name: 'Parent', email: cleanEmail, password })
                  : api.loginParent({ email: cleanEmail, password });
                action
                  .then((payload) => {
                    app.setParent?.(payload.parent);
                    app.setParentToken?.(payload.token);
                    const linkProfile = app.profile.id
                      ? api.updateProfile(
                          app.profile.id,
                          { name: app.profile.name, avatar: app.profile.avatar, story_time: app.profile.storyTime },
                          payload.token
                        )
                      : Promise.resolve(app.profile);
                    linkProfile
                      .then((profile) => {
                        const normalized = normalizeChildProfile(profile);
                        app.setProfile(normalized);
                        setSelectedProfileId(normalized.id ?? null);
                        return api.profiles(payload.token);
                      })
                      .then((profilesPayload) => setProfiles(profilesPayload.profiles.map(normalizeChildProfile)))
                      .catch(() => undefined);
                    setParentMessage('Compte parent connecté');
                  })
                  .catch((error) => {
                    const message = `${authMode === 'register' ? 'Création impossible' : 'Connexion impossible'}: ${error instanceof Error ? error.message : 'backend indisponible'}`;
                    setParentMessage(message);
                    Alert.alert('Compte parent', message);
                  });
              }}
            />
            {parentMessage ? <Text style={styles.parentMessage}>{parentMessage}</Text> : null}
          </View>
        )}
      </Card>
      ) : null}
      {activeParentTab === 'children' ? (
      <Card>
        <Text style={styles.cardTitle}>Profils enfants</Text>
        {(profiles.length ? profiles : [app.profile]).map((item, index) => (
          <View key={item.id ?? item.name} style={styles.profileRow}>
            <View style={styles.profileRowTitle}>
              <View style={styles.profileRowAvatar}>
                <AvatarThumb avatar={item.avatar} />
              </View>
              <Text style={styles.profileRowName}>{item.name}</Text>
            </View>
            {editingProfileId === (item.id ?? item.name) ? (
            <View style={styles.profileEditGrid}>
              <TextInput
                value={item.name}
                onChangeText={(name) => setProfiles((profiles.length ? profiles : [app.profile]).map((profile, profileIndex) => (profileIndex === index ? { ...profile, name } : profile)))}
                placeholder="Nom enfant"
                style={styles.parentInput}
              />
              <AvatarChoices
                value={item.avatar}
                onChange={(avatar) => setProfiles((profiles.length ? profiles : [app.profile]).map((profile, profileIndex) => (profileIndex === index ? { ...profile, avatar } : profile)))}
              />
              <TextInput
                value={item.storyTime ?? storyReminder}
                onChangeText={(storyTime) => setProfiles((profiles.length ? profiles : [app.profile]).map((profile, profileIndex) => (profileIndex === index ? { ...profile, storyTime } : profile)))}
                placeholder="20:30"
                style={styles.parentInput}
              />
            </View>
            ) : null}
            <View style={styles.profileActions}>
              <Pressable
                style={styles.profileAction}
                onPress={() => {
                  if (editingProfileId !== (item.id ?? item.name)) {
                    setEditingProfileId(item.id ?? item.name);
                    return;
                  }
                  if (!item.id) return;
                  api
                    .updateProfile(item.id, { name: item.name, avatar: item.avatar, story_time: item.storyTime ?? storyReminder }, app.parentToken)
                    .then((updated) => {
                      const normalized = normalizeChildProfile(updated);
                      const currentProfiles = profiles.length ? profiles : [app.profile];
                      setProfiles(currentProfiles.map((profile) => (profile.id === normalized.id ? normalized : profile)));
                      if (app.profile.id === normalized.id || selectedProfileId === normalized.id) {
                        app.setProfile(normalized);
                        setSelectedProfileId(normalized.id ?? null);
                      }
                      setParentMessage('Profil modifié');
                      setEditingProfileId(null);
                      loadParentDashboard();
                    })
                    .catch(() => setParentMessage('Impossible de modifier ce profil'));
                }}
              >
                <Text style={styles.profileActionText}>{editingProfileId === (item.id ?? item.name) ? 'Enregistrer' : 'Modifier'}</Text>
              </Pressable>
              <Pressable
                style={[styles.profileAction, styles.profileActionDanger]}
                onPress={() => {
                  if (!item.id) return;
                  api
                    .deleteProfile(item.id, app.parentToken)
                    .then(() => {
                      setProfiles(profiles.filter((profile) => profile.id !== item.id));
                      setParentMessage('Profil supprimé');
                    })
                    .catch(() => setParentMessage('Impossible de supprimer ce profil'));
                }}
              >
                <Text style={styles.profileActionText}>Supprimer</Text>
              </Pressable>
            </View>
          </View>
        ))}
        <View style={styles.profileRow}>
          <Text style={styles.profileRowName}>Ajouter enfant</Text>
          <TextInput value={childName} onChangeText={setChildName} placeholder="Nom enfant" style={styles.parentInput} />
          <AvatarChoices value={childAvatar} onChange={setChildAvatar} />
          <TextInput value={childStoryTime} onChangeText={setChildStoryTime} placeholder="20:30" style={styles.parentInput} />
        </View>
        <Button
          title="Ajouter enfant"
          variant="sage"
          onPress={() =>
            api
              .createProfile({ name: childName || `Enfant ${profiles.length + 1}`, avatar: childAvatar, story_time: childStoryTime }, app.parentToken)
              .then((created) => {
                const normalized = normalizeChildProfile(created);
                setProfiles([...profiles, normalized]);
                setChildName('');
                setChildAvatar('camel');
                setParentMessage('Profil ajouté');
              })
              .catch(() => setParentMessage('Impossible d’ajouter ce profil'))
          }
        />
      </Card>
      ) : null}
      {activeParentTab === 'settings' ? (
      <Card>
        <Text style={styles.cardTitle}>Réglages rapides</Text>
        <View style={styles.profileEditGrid}>
          <TextInput value={screenLimit} onChangeText={(value) => setScreenLimit(value.replace(/\D/g, '').slice(0, 3))} keyboardType="number-pad" placeholder="Limite minutes" style={styles.parentInput} />
          <ChoiceChips value={storyReminder} options={['19:30', '20:00', '20:30', '21:00']} onChange={setStoryReminder} />
          <ChoiceChips value={preferredReciter} options={['Reciteur 1', 'Reciteur 2', 'Reciteur 3']} onChange={setPreferredReciter} />
          <TextInput value={settingsPin} onChangeText={(value) => setSettingsPin(value.replace(/\D/g, '').slice(0, 4))} keyboardType="number-pad" secureTextEntry placeholder="Nouveau PIN" style={styles.parentInput} />
          <TextInput value={confirmPin} onChangeText={(value) => setConfirmPin(value.replace(/\D/g, '').slice(0, 4))} keyboardType="number-pad" secureTextEntry placeholder="Confirmer PIN" style={styles.parentInput} />
          <ChoiceChips value={windowFrom} options={['16:30', '17:00', '18:00']} onChange={setWindowFrom} />
          <ChoiceChips value={windowTo} options={['20:00', '21:00', '22:00']} onChange={setWindowTo} />
        </View>
        <View style={styles.notificationRow}>
          {[
            ['story_reminder', 'Histoire'],
            ['sleep_reminder', 'Sommeil'],
            ['badge_unlocked', 'Badges']
          ].map(([key, label]) => (
            <Pressable
              key={key}
              style={[styles.notificationChip, notifications[key as keyof typeof notifications] && styles.notificationChipActive]}
              onPress={() => setNotifications((current) => ({ ...current, [key]: !current[key as keyof typeof current] }))}
            >
              <Text style={[styles.notificationChipText, notifications[key as keyof typeof notifications] && styles.notificationChipTextActive]}>{label}</Text>
            </Pressable>
          ))}
        </View>
        <Button
          title="Enregistrer réglages"
          onPress={() =>
            settingsPin && settingsPin !== confirmPin
              ? setParentMessage('Les deux PIN ne correspondent pas')
              : (app.parentToken
                ? api.saveParentSettings(
                    {
                      ...(settingsPin.length === 4 ? { pin: settingsPin } : {}),
                      daily_screen_limit_minutes: Number(screenLimit) || 30,
                      preferred_reciter: preferredReciter,
                      notification_preferences: { ...notifications, subscription_ending: false },
                      allowed_time_windows: [{ from: windowFrom, to: windowTo }]
                    },
                    app.parentToken
                  )
                : Promise.resolve())
              .then(() => {
                if (app.profile.id) {
                  api.updateProfile(app.profile.id, { story_time: storyReminder }, app.parentToken).catch(() => undefined);
                  app.setProfile({ ...app.profile, storyTime: storyReminder });
                }
                if (settingsPin.length === 4) {
                  setParentPin(settingsPin);
                  storage.saveParentPin(settingsPin).catch(() => undefined);
                }
                setSettingsPin('');
                setConfirmPin('');
                setParentMessage('Réglages enregistrés');
                return applyReminderSettings({
                  storyReminder: notifications.story_reminder,
                  sleepReminder: notifications.sleep_reminder,
                  storyTime: storyReminder,
                  sleepTime: windowTo
                });
              })
              .catch(() => setParentMessage('Impossible d’enregistrer les réglages'))
          }
          variant="sage"
        />
        {parentMessage ? <Text style={styles.parentMessage}>{parentMessage}</Text> : null}
        <Button title="Retour accueil" onPress={() => app.setScreen('home')} variant="ghost" />
      </Card>
      ) : null}
      {activeParentTab === 'progress' ? (
        <Card>
          <Text style={styles.cardTitle}>Résumé</Text>
          <Text style={styles.cardText}>{app.profile.name} a {dashboard?.stats.stars ?? app.profile.stars} étoiles et avance à son rythme.</Text>
          <Button title="Retour accueil" onPress={() => app.setScreen('home')} variant="ghost" />
        </Card>
      ) : null}
      </View>
    </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

function ChoiceChips(props: { value: string; options: string[]; onChange: (value: string) => void }) {
  return (
    <View style={styles.choiceChips}>
      {props.options.map((option) => (
        <Pressable key={option} onPress={() => props.onChange(option)} style={[styles.choiceChip, props.value === option && styles.choiceChipActive]}>
          <Text style={[styles.choiceChipText, props.value === option && styles.choiceChipTextActive]}>{option}</Text>
        </Pressable>
      ))}
    </View>
  );
}

function AvatarChoices(props: { value: ChildProfile['avatar']; onChange: (value: ChildProfile['avatar']) => void }) {
  return (
    <View style={styles.avatarMiniChoices}>
      {avatarOptions.map((option) => (
        <Pressable key={option} onPress={() => props.onChange(option)} style={[styles.avatarMiniChoice, props.value === option && styles.avatarMiniChoiceActive]}>
          <AvatarThumb avatar={option} />
        </Pressable>
      ))}
    </View>
  );
}

function ParentProgressChart({ values }: { values: number[] }) {
  const days = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
  const [chartWidth, setChartWidth] = React.useState(0);
  const safeValues = days.map((_, index) => values[index] ?? 0);
  const max = Math.max(...safeValues, 1);
  const plotHeight = 126;
  const points = safeValues.map((value, index) => {
    const columnWidth = chartWidth / days.length;
    const height = 44 + (value / max) * 78;
    return {
      x: columnWidth * index + columnWidth / 2,
      y: plotHeight - height,
      height
    };
  });
  return (
    <View style={styles.parentChartCard}>
      <Text style={styles.parentChartTitle}>Progression hebdo</Text>
      <View style={styles.parentChart} onLayout={(event) => setChartWidth(event.nativeEvent.layout.width)}>
        {safeValues.map((value, index) => {
          const height = points[index]?.height ?? 44;
          return (
            <View key={`${days[index]}-${index}`} style={styles.parentChartColumn}>
              <View style={[styles.parentBar, index === 5 && styles.parentBarHot, { height }]} />
              <Text style={styles.parentDay}>{days[index]}</Text>
            </View>
          );
        })}
        {chartWidth > 0
          ? points.slice(0, -1).map((point, index) => {
              const next = points[index + 1];
              const dx = next.x - point.x;
              const dy = next.y - point.y;
              const length = Math.sqrt(dx * dx + dy * dy);
              const angle = Math.atan2(dy, dx) * (180 / Math.PI);
              return (
                <View
                  key={`line-${index}`}
                  style={[
                    styles.parentLine,
                    {
                      left: point.x,
                      top: point.y,
                      width: length,
                      transform: [{ rotate: `${angle}deg` }]
                    }
                  ]}
                />
              );
            })
          : null}
      </View>
    </View>
  );
}

function ParentRecentBadges({ items }: { items?: Array<{ title: string; symbol: string }> }) {
  const recent = (items ?? []).slice(0, 3);
  if (!recent.length) {
    return (
      <View style={styles.parentBadgesCard}>
        <Text style={styles.parentChartTitle}>Badges récents</Text>
        <View style={styles.parentEmptyBadgeState}>
          <Text style={styles.parentEmptyText}>Aucun badge pour le moment</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.parentBadgesCard}>
      <Text style={styles.parentChartTitle}>Badges récents</Text>
      <View style={styles.parentBadgesRow}>
        {recent.map((badge, index) => (
          <View key={badge.title} style={styles.parentBadgeItem}>
            <View style={[styles.parentBadgeMedal, index === 1 && styles.parentBadgeBlue, index === 2 && styles.parentBadgeGold]}>
              <Text style={styles.parentBadgeIcon}>{symbolText[badge.symbol]}</Text>
            </View>
            <Text style={styles.parentBadgeLabel}>{badge.title}</Text>
          </View>
        ))}
        <View style={styles.parentBadgeNext}>
          <Text style={styles.parentBadgeNextText}>›</Text>
        </View>
      </View>
    </View>
  );
}

function BottomNav({ app }: { app: AppScreen }) {
  const items: { screen: ScreenName; label: string; icon: string }[] = [
    { screen: 'home', label: 'Accueil', icon: '⌂' },
    { screen: 'stories', label: 'Histoires', icon: '□' },
    { screen: 'sleep', label: 'Dormir', icon: '☾' },
    { screen: 'stars', label: 'Étoiles', icon: '★' }
  ];
  return (
    <View style={styles.bottomNav}>
      {items.map((item) => {
        const active = app.screen === item.screen || (item.screen === 'stories' && app.screen === 'reader');
        return (
          <Pressable key={item.screen} onPress={() => app.setScreen(item.screen)} style={styles.navItem}>
            <Text style={[styles.navIcon, active && styles.navActive]}>{item.icon}</Text>
            <Text style={[styles.navLabel, active && styles.navActive]}>{item.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.beige100 },
  safeNight: { backgroundColor: colors.night900 },
  topBar: { minHeight: 52, paddingHorizontal: space.screen, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  logo: { minWidth: 46, height: 38, borderRadius: radius.full, backgroundColor: colors.terracotta500, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.md },
  logoMark: { color: colors.cream, fontSize: 17, fontWeight: '900' },
  themeToggle: { width: 44, height: 44, borderRadius: radius.full, backgroundColor: colors.sage50, alignItems: 'center', justifyContent: 'center' },
  themeToggleNight: { backgroundColor: colors.night700 },
  themeToggleText: { color: colors.terracotta700, fontSize: 20, fontWeight: '800' },
  content: { flex: 1 },
  keyboardRoot: { flex: 1 },
  scroll: { padding: space.screen, paddingBottom: 116, gap: space.xl },
  parentScroll: { paddingBottom: 180, backgroundColor: '#F5E7D4' },
  onboarding: { flex: 1, padding: space.screen, justifyContent: 'space-between' },
  onboardingImage: { opacity: 0.32 },
  onboardingShade: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(245,237,224,0.72)' },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 5, zIndex: 1 },
  dot: { width: 6, height: 6, borderRadius: radius.full, backgroundColor: 'rgba(58,53,48,0.22)' },
  dotActive: { width: 17, backgroundColor: colors.terracotta500 },
  onboardingPanel: { flexGrow: 1, justifyContent: 'center', paddingVertical: space.section, gap: space.md },
  onboardingBrand: { color: colors.terracotta700, fontSize: 15, fontWeight: '900', textAlign: 'center' },
  eyebrow: { color: colors.terracotta700, fontSize: 12, fontWeight: '900', letterSpacing: 1 },
  heroTitle: { color: colors.ink, fontSize: 32, lineHeight: 39, fontWeight: '900', marginTop: space.sm },
  heroText: { color: colors.inkSoft, fontSize: 17, lineHeight: 25, marginTop: space.md },
  onboardingControls: { gap: space.md, zIndex: 1 },
  onboardingCards: { gap: space.sm, marginTop: space.md },
  trustCard: { flexDirection: 'row', alignItems: 'center', gap: space.md, backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: radius.md, padding: space.md },
  promiseIconsRow: { flexDirection: 'row', gap: space.md, justifyContent: 'center', marginBottom: space.sm },
  promiseIconCard: { width: 82, height: 82, borderRadius: radius.lg, backgroundColor: 'rgba(255,255,255,0.92)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.beige700, ...shadow.md },
  promiseIcon: { fontSize: 30 },
  promiseSlash: { position: 'absolute', color: colors.terracotta700, fontSize: 62, lineHeight: 70, fontWeight: '300', transform: [{ rotate: '18deg' }] },
  loadingSplash: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: space.xl },
  loadingLogo: { color: colors.terracotta700, fontSize: 52, fontWeight: '900' },
  loadingStar: { color: colors.gold500, fontSize: 48, fontWeight: '900' },
  testimonialCard: { backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: radius.md, padding: space.md, borderWidth: 1, borderColor: colors.beige700 },
  testimonialStars: { color: colors.gold500, fontSize: 14, fontWeight: '900' },
  nameInput: { backgroundColor: colors.cream, borderRadius: radius.md, padding: space.lg, borderWidth: 1, borderColor: colors.beige700 },
  nameLabel: { color: colors.inkSoft, fontSize: 12, fontWeight: '700' },
  nameTextInput: { color: colors.ink, fontSize: 22, fontWeight: '900', marginTop: 2, padding: 0 },
  avatarOptions: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginTop: space.md },
  avatarOption: { width: '31.4%', aspectRatio: 1, borderRadius: radius.lg, backgroundColor: 'rgba(255,255,255,0.88)', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.beige700, overflow: 'hidden' },
  avatarOptionSelected: { borderColor: colors.terracotta500, backgroundColor: '#FCEFE6' },
  avatarOptionIcon: { fontSize: 34 },
  avatarOptionImage: { width: '100%', height: '100%', borderRadius: radius.lg },
  timeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md, marginTop: space.md },
  timeChoice: { minWidth: '47.8%', padding: space.lg, borderRadius: radius.md, borderWidth: 2, borderColor: colors.beige700, backgroundColor: 'rgba(255,255,255,0.88)', alignItems: 'center' },
  timeChoiceSelected: { borderColor: colors.terracotta500, backgroundColor: '#FCEFE6' },
  timeChoiceText: { color: colors.ink, fontWeight: '900' },
  timeChoiceTextSelected: { color: colors.terracotta700 },
  timeCustomInput: { width: '100%', minHeight: 56, borderRadius: radius.md, borderWidth: 2, borderColor: colors.terracotta500, backgroundColor: colors.cream, color: colors.ink, paddingHorizontal: space.lg, fontSize: 18, fontWeight: '900' },
  projectionBox: { marginTop: space.md, minHeight: 180, borderRadius: radius.lg, backgroundColor: 'rgba(255,255,255,0.88)', padding: space.xl, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around' },
  projectionColumn: { alignItems: 'center', gap: space.sm },
  projectionBar: { width: 34, borderRadius: radius.full, backgroundColor: colors.gold500 },
  projectionLabel: { color: colors.ink, fontWeight: '900' },
  projectionCaption: { position: 'absolute', bottom: space.md, color: colors.inkSoft, fontSize: 12 },
  firstStar: { marginTop: space.section, alignItems: 'center' },
  firstStarHalo: { position: 'absolute', top: 6, width: 128, height: 128, borderRadius: radius.full, backgroundColor: 'rgba(224,178,70,0.18)', borderWidth: 2, borderColor: 'rgba(224,178,70,0.35)' },
  firstStarIcon: { fontSize: 74 },
  firstStarText: { color: colors.gold500, fontWeight: '900', fontSize: 20 },
  welcomeAvatar: { alignSelf: 'center', width: 124, height: 124, borderRadius: radius.full, backgroundColor: colors.terracotta500, alignItems: 'center', justifyContent: 'center', marginTop: space.section, borderWidth: 4, borderColor: colors.white },
  welcomeAvatarText: { fontSize: 54 },
  paywallCompact: { gap: space.md },
  paywallFeatures: { gap: space.sm, marginTop: space.md },
  paywallFeature: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  featureCheck: { width: 24, height: 24, borderRadius: radius.full, backgroundColor: colors.sage500, color: colors.white, textAlign: 'center', lineHeight: 24, fontWeight: '900' },
  featureText: { color: colors.ink, fontSize: 16, fontWeight: '700' },
  offerCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: colors.white, borderRadius: radius.lg, borderWidth: 2, borderColor: colors.beige700, padding: space.xl, marginTop: space.md, ...shadow.md },
  offerAnnualCard: { backgroundColor: '#FFF5E1', borderColor: colors.gold500 },
  offerSelected: { borderColor: colors.terracotta500, backgroundColor: '#FCEFE6' },
  offerBadge: { alignSelf: 'flex-start', backgroundColor: colors.terracotta500, color: colors.white, borderRadius: radius.sm, paddingHorizontal: space.sm, paddingVertical: 3, fontSize: 10, fontWeight: '900', marginBottom: space.sm },
  offerAnnualBadge: { backgroundColor: colors.gold500, color: colors.ink },
  offerCopy: { flex: 1, paddingRight: space.sm },
  offerTitle: { color: colors.ink, fontSize: 19, fontWeight: '900' },
  offerDesc: { color: colors.inkSoft, marginTop: 2 },
  offerPriceBox: { alignItems: 'flex-end' },
  offerWas: { color: colors.inkSoft, textDecorationLine: 'line-through', fontSize: 12 },
  offerPrice: { color: colors.terracotta700, fontSize: 20, fontWeight: '900' },
  paywallTimeline: { flexDirection: 'row', justifyContent: 'space-between', gap: space.sm, marginTop: space.lg },
  timelineStep: { flex: 1, alignItems: 'center', borderRadius: radius.md, backgroundColor: 'rgba(255,255,255,0.88)', padding: space.sm, borderWidth: 1, borderColor: colors.beige700 },
  timelineDot: { width: 26, height: 26, borderRadius: radius.full, backgroundColor: colors.sage500, alignItems: 'center', justifyContent: 'center' },
  timelineDotText: { color: colors.white, fontWeight: '900', fontSize: 12 },
  timelineDay: { color: colors.ink, fontWeight: '900', fontSize: 12, marginTop: 4 },
  timelineLabel: { color: colors.inkSoft, textAlign: 'center', fontSize: 10, marginTop: 2 },
  restoreText: { color: colors.inkSoft, textAlign: 'center', textDecorationLine: 'underline', marginTop: space.md },
  guestLink: { alignItems: 'center', paddingVertical: space.sm },
  guestText: { color: colors.inkSoft, textDecorationLine: 'underline' },
  notificationPreviewCard: { alignItems: 'center', gap: space.xs },
  notificationBell: { fontSize: 44 },
  homeHeader: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  avatarCircle: { width: 58, height: 58, borderRadius: radius.full, backgroundColor: colors.terracotta500, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: colors.white, overflow: 'hidden' },
  avatarCircleImage: { width: 58, height: 58, borderRadius: radius.full },
  avatarText: { fontSize: 26 },
  homeName: { color: colors.ink, fontSize: 26, fontWeight: '900' },
  pillars: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md, marginTop: space.md },
  pillar: { width: '47.8%', minHeight: 132, backgroundColor: 'rgba(255,255,255,0.86)', borderRadius: radius.lg, padding: space.lg, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.beige700, ...shadow.md },
  pillarNight: { backgroundColor: colors.night700, borderColor: colors.night500 },
  pillarIcon: { fontSize: 32, color: colors.terracotta700, fontWeight: '900' },
  pillarIconNight: { color: colors.starGold },
  pillarTitle: { color: colors.ink, fontSize: 17, fontWeight: '900', marginTop: space.sm },
  pillarDesc: { color: colors.inkSoft, fontSize: 12 },
  pillarTextNight: { color: colors.white },
  pillarDescNight: { color: '#BBC3DC' },
  cardTitle: { color: colors.ink, fontSize: 19, fontWeight: '900' },
  cardText: { color: colors.inkSoft, fontSize: 15, lineHeight: 22, marginVertical: space.sm },
  parentsLink: { alignSelf: 'center', padding: space.md },
  parentsLinkText: { color: colors.terracotta700, fontWeight: '800' },
  storyReferenceScreen: { flex: 1, backgroundColor: '#F8EBD7' },
  storyReferenceImage: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  storyTapZone: { position: 'absolute', zIndex: 5 },
  storyTapBack: { left: '2.5%', top: '3.5%', width: '12%', height: '8%' },
  storyTapSearch: { right: '2.5%', top: '3.5%', width: '12%', height: '8%' },
  storyTapAdam: { left: '10%', top: '25%', width: '28%', height: '17%' },
  storyTapNouh: { left: '48%', top: '31%', width: '31%', height: '18%' },
  storyTapIbrahim: { left: '37%', top: '49%', width: '27%', height: '23%' },
  storyTapMoussa: { left: '7%', top: '63%', width: '28%', height: '16%' },
  storyTapIssa: { left: '39%', top: '70%', width: '25%', height: '13%' },
  storyTapMohammed: { right: '7%', top: '75%', width: '28%', height: '13%' },
  storyTapNavHome: { left: '0%', bottom: '0%', width: '25%', height: '11.5%' },
  storyTapNavStories: { left: '25%', bottom: '0%', width: '25%', height: '11.5%' },
  storyTapNavSleep: { left: '50%', bottom: '0%', width: '25%', height: '11.5%' },
  storyTapNavStars: { left: '75%', bottom: '0%', width: '25%', height: '11.5%' },
  storyMapScreen: { flex: 1, paddingHorizontal: 18, paddingTop: 44, paddingBottom: 92 },
  mapCloudLeft: { position: 'absolute', left: -24, top: 134, width: 178, height: 74, borderRadius: 56, backgroundColor: 'rgba(255,255,255,0.58)' },
  mapCloudRight: { position: 'absolute', right: -42, top: 142, width: 188, height: 78, borderRadius: 60, backgroundColor: 'rgba(255,255,255,0.5)' },
  mapSparkle: { position: 'absolute', color: 'rgba(198,153,83,0.42)', fontWeight: '900' },
  mapSparkleOne: { top: 22, left: '25%', fontSize: 22 },
  mapSparkleTwo: { top: 82, right: '17%', fontSize: 26 },
  mapSparkleThree: { top: 36, right: '23%', fontSize: 28 },
  mapHeaderHero: { minHeight: 116, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 4 },
  mapHeaderTitleWrap: { flex: 1, alignItems: 'center', paddingTop: 12, minWidth: 0 },
  mapBareButton: { width: 38, height: 58, alignItems: 'center', justifyContent: 'center', borderRadius: radius.full },
  mapBareIcon: { color: '#4A2516', fontSize: 58, lineHeight: 56, fontWeight: '300' },
  mapSearchIcon: { color: '#4A2516', fontSize: 42, lineHeight: 46, fontWeight: '300', transform: [{ rotate: '-18deg' }] },
  mapHeroTitle: { color: '#43210F', fontSize: 29, lineHeight: 35, fontWeight: '900', textAlign: 'center', width: '100%' },
  mapHeroSubtitle: { color: '#7E6756', fontSize: 20, lineHeight: 26, marginTop: 8, textAlign: 'center' },
  mapCardShell: { flex: 1, borderTopLeftRadius: 34, borderTopRightRadius: 34, backgroundColor: 'rgba(255,250,238,0.94)', overflow: 'hidden', paddingTop: 24, borderWidth: 1, borderColor: 'rgba(255,255,255,0.65)', shadowColor: '#B68B54', shadowOffset: { width: 0, height: -2 }, shadowOpacity: 0.18, shadowRadius: 18, elevation: 8 },
  mapProgressTrack: { width: '60%', alignSelf: 'center', height: 14, borderRadius: radius.full, backgroundColor: '#E6D9C7', overflow: 'hidden', borderWidth: 1, borderColor: '#D2C2AA' },
  mapProgressFill: { height: '100%', borderRadius: radius.full, backgroundColor: '#DFA83B' },
  mapProgressText: { color: '#3B261B', textAlign: 'center', fontSize: 18, fontWeight: '800', marginTop: 11, marginBottom: 6 },
  mapJourney: { flex: 1, minHeight: 600, position: 'relative', overflow: 'hidden' },
  mapLandLeft: { position: 'absolute', left: -86, top: 226, width: 286, height: 438, borderRadius: 136, backgroundColor: '#B8CE5E', transform: [{ rotate: '18deg' }] },
  mapLandRight: { position: 'absolute', right: -88, top: 108, width: 300, height: 540, borderRadius: 142, backgroundColor: '#A8C85F', transform: [{ rotate: '-12deg' }] },
  mapIslandBottom: { position: 'absolute', left: 106, bottom: -30, width: 288, height: 148, borderRadius: 96, backgroundColor: '#B7CE67', transform: [{ rotate: '-11deg' }] },
  mapRiverTop: { position: 'absolute', right: -48, top: 142, width: 206, height: 104, borderRadius: 56, backgroundColor: '#7DCDD9', transform: [{ rotate: '-15deg' }] },
  mapRiverBottom: { position: 'absolute', left: -82, bottom: 40, width: 242, height: 118, borderRadius: 78, backgroundColor: '#7DCDD9', transform: [{ rotate: '-16deg' }] },
  mapRoad: { position: 'absolute', left: 30, top: 178, width: 320, height: 518, borderRadius: 174, borderWidth: 48, borderColor: '#FFF4E2', transform: [{ rotate: '17deg' }] },
  mapRoadInner: { position: 'absolute', left: 78, top: 228, width: 224, height: 438, borderRadius: 140, borderWidth: 2, borderColor: 'rgba(185,135,72,0.22)', transform: [{ rotate: '17deg' }] },
  mapMountain: { position: 'absolute', width: 0, height: 0, borderLeftWidth: 44, borderRightWidth: 44, borderBottomWidth: 96, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderBottomColor: '#B5794C' },
  mapMountainLeft: { left: 0, top: 270, transform: [{ rotate: '-8deg' }] },
  mapMountainRight: { right: 16, top: 70, transform: [{ rotate: '8deg' }] },
  mapMountainFarRight: { right: -18, top: 38, borderLeftWidth: 38, borderRightWidth: 38, borderBottomWidth: 118, borderBottomColor: '#C68B5D', transform: [{ rotate: '4deg' }] },
  mapLakeLeft: { position: 'absolute', left: 2, top: 388, width: 92, height: 38, borderRadius: 28, backgroundColor: '#73C9D8', transform: [{ rotate: '-16deg' }] },
  mapLakeRight: { position: 'absolute', right: 0, top: 470, width: 110, height: 42, borderRadius: 28, backgroundColor: '#73C9D8', transform: [{ rotate: '-14deg' }] },
  mapRockOne: { position: 'absolute', left: 22, bottom: 82, width: 44, height: 22, borderRadius: 20, backgroundColor: '#B78054', transform: [{ rotate: '-14deg' }] },
  mapRockTwo: { position: 'absolute', left: 58, bottom: 84, width: 34, height: 18, borderRadius: 18, backgroundColor: '#C99161', transform: [{ rotate: '-12deg' }] },
  mapPalm: { position: 'absolute', width: 42, height: 62, zIndex: 1 },
  mapPalmLeft: { left: 18, top: 366, transform: [{ rotate: '-10deg' }] },
  mapPalmRight: { right: 20, top: 222, transform: [{ rotate: '10deg' }] },
  mapPalmBottom: { left: 156, bottom: 88, transform: [{ rotate: '-8deg' }] },
  mapPalmTrunk: { position: 'absolute', left: 18, top: 24, width: 7, height: 34, borderRadius: 5, backgroundColor: '#A96F3E', transform: [{ rotate: '10deg' }] },
  mapPalmLeaf: { position: 'absolute', top: 10, width: 30, height: 14, borderRadius: 14, backgroundColor: '#5FA45C' },
  mapPalmLeafOne: { left: 6, transform: [{ rotate: '-28deg' }] },
  mapPalmLeafTwo: { left: 12, top: 4, backgroundColor: '#6DBA62' },
  mapPalmLeafThree: { right: 2, transform: [{ rotate: '30deg' }] },
  mapPathDot: { position: 'absolute', width: 7, height: 7, borderRadius: 4, backgroundColor: '#B89A68', borderWidth: 1, borderColor: 'rgba(255,255,255,0.55)', zIndex: 2 },
  mapMedallion: { position: 'absolute', width: 112, alignItems: 'center', zIndex: 3 },
  mapMedallionCurrent: { zIndex: 5 },
  mapMedallionLocked: { opacity: 0.86 },
  mapBubble: { width: 82, height: 82, borderRadius: radius.full, backgroundColor: '#F4C453', borderWidth: 6, borderColor: '#B98A25', alignItems: 'center', justifyContent: 'center', shadowColor: '#8F6424', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.25, shadowRadius: 10, elevation: 8 },
  mapBubbleCurrent: { width: 104, height: 104, borderWidth: 7, backgroundColor: '#F7CD5B', borderColor: '#B78924' },
  mapBubbleLocked: { backgroundColor: '#CFCFCF', borderColor: '#9A9A9A' },
  mapBubbleIcon: { fontSize: 34 },
  mapBubbleImage: { width: '88%', height: '88%', borderRadius: radius.full },
  mapCheck: { position: 'absolute', right: -9, top: -5, width: 38, height: 38, borderRadius: radius.full, backgroundColor: '#5EBD6D', color: colors.white, textAlign: 'center', lineHeight: 36, fontSize: 25, fontWeight: '900', borderWidth: 3, borderColor: colors.white, overflow: 'hidden' },
  mapPlay: { position: 'absolute', bottom: -13, width: 42, height: 42, borderRadius: radius.full, backgroundColor: colors.white, color: '#B47725', textAlign: 'center', lineHeight: 42, fontSize: 22, fontWeight: '900', overflow: 'hidden', shadowColor: '#8F6424', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.24, shadowRadius: 8, elevation: 8 },
  mapNamePill: { marginTop: 8, paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.md, backgroundColor: 'rgba(255,255,255,0)' },
  mapNamePillCurrent: { backgroundColor: 'rgba(255,255,255,0.88)', paddingHorizontal: 12, paddingVertical: 8, shadowColor: '#A67A43', shadowOffset: { width: 0, height: 7 }, shadowOpacity: 0.16, shadowRadius: 10, elevation: 5 },
  mapName: { color: '#4A2718', fontSize: 19, lineHeight: 23, fontWeight: '900', textAlign: 'center' },
  mapNameLocked: { color: '#858585' },
  mapMeta: { color: '#4A2718', fontSize: 13, textAlign: 'center', marginTop: 2 },  readerCard: { gap: space.md },
  readerSymbol: { fontSize: 72, textAlign: 'center' },
  storyText: { color: colors.ink, fontSize: 19, lineHeight: 30 },
  audioButton: { backgroundColor: colors.terracotta500, borderRadius: radius.md, padding: space.lg, alignItems: 'center' },
  audioButtonDisabled: { backgroundColor: colors.beige700 },
  audioText: { color: colors.white, fontWeight: '900' },
  row: { flexDirection: 'row', gap: space.md, alignItems: 'center', justifyContent: 'space-between' },
  quizPrompt: { color: colors.ink, fontSize: 22, lineHeight: 30, textAlign: 'center', fontWeight: '900' },
  quizReferenceScreen: { flex: 1, backgroundColor: '#FFF8ED' },
  quizReferenceImage: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  quizReferenceTap: { position: 'absolute', zIndex: 5 },
  quizReferenceFalse: { left: '24%', top: '72%', width: '20%', height: '13%' },
  quizReferenceTrue: { right: '24%', top: '72%', width: '20%', height: '13%' },
  quizScreen: { flex: 1, paddingHorizontal: 42, paddingTop: 72, paddingBottom: 32, alignItems: 'center', backgroundColor: '#FFF8ED' },
  quizScroll: { width: '100%', flex: 1, zIndex: 1 },
  quizScrollContent: { alignItems: 'center', paddingBottom: 34 },
  quizBgImage: { opacity: 0.28 },
  quizShade: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(253,246,234,0.72)' },
  quizWatercolor: { position: 'absolute', opacity: 0.42, backgroundColor: '#EFD9B4' },
  quizWatercolorTop: { left: -56, top: -24, width: 238, height: 214, borderTopRightRadius: 118, borderBottomRightRadius: 150, transform: [{ rotate: '-18deg' }] },
  quizWatercolorMiddle: { right: -70, top: 448, width: 210, height: 250, borderTopLeftRadius: 150, borderBottomLeftRadius: 108, backgroundColor: '#EEE0C6', transform: [{ rotate: '18deg' }] },
  quizWatercolorBottom: { left: 96, bottom: 18, width: 254, height: 150, borderRadius: 120, backgroundColor: '#E8D8B8', transform: [{ rotate: '-16deg' }] },
  quizGoldDustLeft: { position: 'absolute', left: 16, top: 170, width: 7, height: 186, borderRadius: radius.full, borderWidth: 2, borderColor: 'rgba(197,158,85,0.34)' },
  quizGoldDustRight: { position: 'absolute', right: 70, bottom: 210, width: 8, height: 136, borderRadius: radius.full, borderWidth: 2, borderColor: 'rgba(197,158,85,0.28)' },
  quizLogo: { color: '#BE654E', fontSize: 39, lineHeight: 47, fontWeight: '700', zIndex: 1, marginTop: 54, marginBottom: 94 },
  quizCard: { width: '100%', minHeight: 384, borderRadius: 32, backgroundColor: 'rgba(255,255,255,0.82)', paddingHorizontal: 28, paddingTop: 90, paddingBottom: 68, alignItems: 'center', justifyContent: 'center', zIndex: 1, shadowColor: '#BCA27C', shadowOffset: { width: 0, height: 18 }, shadowOpacity: 0.24, shadowRadius: 24, elevation: 9 },
  quizTypePill: { position: 'absolute', top: 32, alignSelf: 'center', overflow: 'hidden', borderRadius: radius.full, backgroundColor: '#F3E7D6', color: '#B9654F', paddingHorizontal: 28, paddingVertical: 10, fontSize: 24, lineHeight: 30, fontWeight: '700' },
  quizPromptLarge: { color: '#221E1B', fontSize: 34, lineHeight: 48, textAlign: 'center', fontWeight: '400' },
  quizDecor: { position: 'absolute', right: 36, bottom: 38, color: '#BCA367', fontSize: 52, opacity: 0.8 },
  quizBooleanRow: { width: '100%', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', zIndex: 1, marginTop: 106, paddingHorizontal: 42 },
  quizRoundButton: { width: 106, height: 106, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center', borderWidth: 8, shadowColor: '#9C765B', shadowOffset: { width: 0, height: 13 }, shadowOpacity: 0.24, shadowRadius: 16, elevation: 8 },
  quizFalseButton: { backgroundColor: '#C76F58', borderColor: 'rgba(199,111,88,0.32)' },
  quizTrueButton: { backgroundColor: '#94B08A', borderColor: 'rgba(148,176,138,0.32)' },
  quizSelectedButton: { borderColor: colors.white, transform: [{ scale: 1.06 }] },
  quizRoundText: { color: colors.white, fontSize: 67, lineHeight: 78, fontWeight: '300' },
  quizChoicesPanel: { width: '100%', gap: space.md, zIndex: 1, marginTop: 26 },
  quizFeedback: { width: '100%', borderRadius: radius.lg, backgroundColor: 'rgba(255,255,255,0.88)', padding: space.md, gap: space.sm, zIndex: 1, ...shadow.md },
  quizFeedbackCompact: { padding: space.sm, gap: space.xs },
  quizFeedbackText: { color: colors.ink, fontSize: 18, fontWeight: '900', textAlign: 'center' },
  quizNextButton: { minHeight: 50, borderRadius: radius.full, backgroundColor: colors.terracotta500, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.lg },
  quizNextText: { color: colors.white, fontSize: 16, fontWeight: '900' },
  quizHomeIndicator: { width: 154, height: 5, borderRadius: radius.full, backgroundColor: '#C6A66A', opacity: 0.92, marginTop: 'auto', zIndex: 1 },
  choice: { minHeight: 62, flexDirection: 'row', alignItems: 'center', gap: space.md, backgroundColor: 'rgba(255,255,255,0.88)', borderRadius: radius.md, padding: space.lg, borderWidth: 2, borderColor: colors.beige700 },
  choiceOk: { borderColor: colors.sage500, backgroundColor: colors.sage50 },
  choiceBad: { borderColor: colors.rose, backgroundColor: '#F8E9E5' },
  choiceLetter: { width: 30, height: 30, borderRadius: radius.sm, backgroundColor: colors.beige500, textAlign: 'center', lineHeight: 30, color: colors.ink, fontWeight: '900' },
  choiceText: { color: colors.ink, fontSize: 16, fontWeight: '700', flex: 1 },
  feedback: { gap: space.sm },
  duaCard: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  duaSymbol: { fontSize: 24, width: 40 },
  duaSymbolImage: { width: 40, height: 40, borderRadius: radius.full },
  duaBody: { flex: 1 },
  arabic: { color: colors.ink, fontSize: 24, marginTop: space.xs },
  playRound: { width: 34, height: 34, borderRadius: radius.full, backgroundColor: colors.terracotta500, color: colors.white, textAlign: 'center', lineHeight: 34 },
  sleepBg: { flex: 1 },
  sleepImage: { opacity: 0.42 },
  sleepScroll: { padding: space.screen, paddingBottom: 116, gap: space.xl, minHeight: '100%', justifyContent: 'center' },
  sleepEyebrow: { color: colors.starGold, fontSize: 12, fontWeight: '900', letterSpacing: 1 },
  sleepTitle: { color: colors.white, fontSize: 34, lineHeight: 40, fontWeight: '900' },
  sleepText: { color: '#DDE2F1', fontSize: 17, lineHeight: 25 },
  sleepCard: { backgroundColor: 'rgba(30,42,74,0.88)', borderColor: colors.night500 },
  sleepCardTitle: { color: colors.white, fontSize: 20, fontWeight: '900' },
  sleepCardText: { color: '#DDE2F1', marginVertical: space.md },
  badgesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  badgeCard: { width: '30.8%', minHeight: 110, alignItems: 'center', justifyContent: 'center', padding: space.sm },
  lockedBadge: { opacity: 0.45 },
  badgeSymbol: { fontSize: 28 },
  badgeName: { color: colors.ink, textAlign: 'center', fontSize: 12, fontWeight: '900', marginTop: space.sm },
  pinScreen: { flex: 1, padding: space.screen, justifyContent: 'center', gap: space.xl },
  pinIcon: { fontSize: 54, textAlign: 'center' },
  pinDots: { flexDirection: 'row', justifyContent: 'center', gap: space.md },
  pinInput: { alignSelf: 'center', width: 150, minHeight: 54, borderRadius: radius.md, backgroundColor: colors.cream, borderWidth: 2, borderColor: colors.terracotta500, color: colors.ink, textAlign: 'center', fontSize: 24, fontWeight: '900' },
  authBox: { gap: space.md },
  parentInput: { minHeight: 50, borderRadius: radius.md, borderWidth: 1, borderColor: colors.beige700, backgroundColor: colors.cream, color: colors.ink, paddingHorizontal: space.lg, fontWeight: '700' },
  profileRow: { gap: space.sm, paddingVertical: space.sm, borderBottomWidth: 1, borderBottomColor: colors.beige500 },
  profileRowTitle: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  profileRowAvatar: { width: 46, height: 46, borderRadius: radius.md, overflow: 'hidden', backgroundColor: colors.beige500 },
  profileRowName: { color: colors.ink, fontSize: 16, fontWeight: '900' },
  profileEditGrid: { gap: space.sm },
  choiceChips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  choiceChip: { paddingHorizontal: space.md, paddingVertical: space.sm, borderRadius: radius.full, backgroundColor: colors.beige500 },
  choiceChipActive: { backgroundColor: colors.sage500 },
  choiceChipText: { color: colors.ink, fontWeight: '800' },
  choiceChipTextActive: { color: colors.white },
  avatarMiniChoices: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  avatarMiniChoice: { width: 54, height: 54, borderRadius: radius.md, backgroundColor: colors.beige500, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'transparent', overflow: 'hidden' },
  avatarMiniChoiceActive: { backgroundColor: '#FCEFE6', borderColor: colors.terracotta500 },
  avatarMiniText: { fontSize: 23 },
  avatarMiniImage: { width: '100%', height: '100%', borderRadius: radius.sm },
  profileActions: { flexDirection: 'row', gap: space.sm },
  profileAction: { flex: 1, minHeight: 38, borderRadius: radius.sm, backgroundColor: colors.sage50, alignItems: 'center', justifyContent: 'center' },
  profileActionDanger: { backgroundColor: '#F8E9E5' },
  profileActionText: { color: colors.ink, fontWeight: '800', fontSize: 12 },
  notificationRow: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginVertical: space.md },
  notificationChip: { paddingHorizontal: space.md, paddingVertical: space.sm, borderRadius: radius.full, backgroundColor: colors.beige500 },
  notificationChipActive: { backgroundColor: colors.terracotta500 },
  notificationChipText: { color: colors.ink, fontWeight: '800' },
  notificationChipTextActive: { color: colors.white },
  parentMessage: { color: colors.terracotta700, fontWeight: '900', textAlign: 'center', marginTop: space.sm },
  parentHelper: { color: '#6E5A47', fontWeight: '800', textAlign: 'center' },
  pinError: { color: colors.rose, textAlign: 'center', fontWeight: '800' },
  pinDot: { width: 15, height: 15, borderRadius: radius.full, borderWidth: 2, borderColor: colors.terracotta500 },
  pinDotFilled: { width: 15, height: 15, borderRadius: radius.full, backgroundColor: colors.terracotta500 },
  parentsTop: { minHeight: 150, backgroundColor: '#C58F78', justifyContent: 'flex-end', paddingHorizontal: space.screen, paddingBottom: 24 },
  parentsTopTitle: { color: colors.white, fontSize: 44, lineHeight: 50, fontWeight: '900' },
  parentsContent: { paddingHorizontal: space.screen, paddingTop: 24, gap: space.lg },
  parentsAdminBlocks: { paddingHorizontal: space.screen, paddingTop: space.xl, gap: space.xl },
  parentsTitle: { color: '#4A2C1E', fontSize: 31, lineHeight: 36, fontWeight: '900' },
  parentsSub: { color: '#8F7C69', fontSize: 22, marginTop: -10 },
  childSelector: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  childChip: { paddingHorizontal: space.md, paddingVertical: space.sm, borderRadius: radius.full, backgroundColor: 'rgba(255,252,244,0.9)', borderWidth: 1, borderColor: colors.beige700 },
  childChipActive: { backgroundColor: colors.terracotta500, borderColor: colors.terracotta500 },
  childChipText: { color: colors.ink, fontWeight: '900' },
  childChipTextActive: { color: colors.white },
  statsRow: { flexDirection: 'row', gap: space.lg },
  parentStatCard: { flex: 1, minHeight: 128, borderRadius: radius.xl, backgroundColor: 'rgba(255,252,244,0.92)', padding: space.xl, justifyContent: 'center', ...shadow.lg },
  parentStatIcon: { color: '#5B3B2A', fontSize: 35, fontWeight: '900', marginBottom: 6 },
  parentStatLabel: { color: '#4A2C1E', fontSize: 18, fontWeight: '700' },
  statCard: { flex: 1 },
  statValue: { color: colors.ink, fontSize: 42, fontWeight: '900' },
  parentChartCard: { minHeight: 208, borderRadius: radius.xl, backgroundColor: 'rgba(255,252,244,0.94)', padding: space.xl, ...shadow.lg },
  parentChartTitle: { color: '#4A2C1E', fontSize: 22, fontWeight: '900' },
  parentChart: { height: 150, marginTop: space.md, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', position: 'relative', overflow: 'hidden' },
  parentChartColumn: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: space.sm },
  parentBar: { width: 38, borderRadius: 10, backgroundColor: '#95B885' },
  parentBarHot: { backgroundColor: '#CC856B' },
  parentDay: { color: '#6E5A47', fontSize: 17, fontWeight: '700' },
  parentLine: { position: 'absolute', height: 3, borderRadius: radius.full, backgroundColor: 'rgba(82,72,57,0.72)' },
  parentBadgesCard: { minHeight: 178, borderRadius: radius.xl, backgroundColor: 'rgba(255,252,244,0.94)', padding: space.xl, ...shadow.lg },
  parentBadgesRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginTop: space.md },
  parentBadgeItem: { width: 86, alignItems: 'center' },
  parentBadgeMedal: { width: 72, height: 72, borderRadius: radius.full, backgroundColor: '#79C64F', borderWidth: 5, borderColor: '#5BAA32', alignItems: 'center', justifyContent: 'center', ...shadow.md },
  parentBadgeBlue: { backgroundColor: '#63B8DE', borderColor: '#338BBE' },
  parentBadgeGold: { backgroundColor: '#F4CB54', borderColor: '#D9A832' },
  parentBadgeIcon: { fontSize: 32 },
  parentBadgeLabel: { color: '#4A2C1E', fontSize: 14, fontWeight: '700', textAlign: 'center', marginTop: space.sm },
  parentEmptyBadgeState: { minHeight: 98, justifyContent: 'center' },
  parentEmptyText: { color: '#6E5A47', fontSize: 16, fontWeight: '800' },
  parentBadgeNext: { width: 58, height: 58, borderRadius: radius.full, backgroundColor: '#E9DECF', alignItems: 'center', justifyContent: 'center', marginLeft: 'auto' },
  parentBadgeNextText: { color: '#8A7865', fontSize: 42, lineHeight: 42, fontWeight: '700' },
  parentTabs: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  parentTab: { flexGrow: 1, minHeight: 40, paddingHorizontal: space.md, borderRadius: radius.full, backgroundColor: 'rgba(255,252,244,0.86)', alignItems: 'center', justifyContent: 'center' },
  parentTabActive: { backgroundColor: colors.terracotta500 },
  parentTabText: { color: colors.ink, fontWeight: '900' },
  parentTabTextActive: { color: colors.white },
  bottomNav: { position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', justifyContent: 'space-around', paddingTop: space.md, paddingBottom: space.xl, backgroundColor: 'rgba(250,246,238,0.96)', borderTopWidth: 1, borderTopColor: colors.beige700 },
  navItem: { alignItems: 'center', minWidth: 68, gap: 2 },
  navIcon: { color: colors.sage700, fontSize: 22, fontWeight: '900' },
  navLabel: { color: colors.inkSoft, fontSize: 12, fontWeight: '700' },
  navActive: { color: colors.terracotta500 }
});
