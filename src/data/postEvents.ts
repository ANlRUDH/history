import type { TimeSlice } from '../types';

export const POST_INDEPENDENCE_SLICES: TimeSlice[] = [
  {
    id: 'integration-constitution',
    index: 33,
    era: 'post',
    periodLabel: '1947 – 1950',
    shortYear: '1947–1950',
    headline: 'Integration of Princely States, Patel, Ambedkar & Constitution',
    summary:
      '565 princely states merge into the Indian Union (Junagadh, Kashmir & Operation Polo in Hyderabad), while Dr B.R. Ambedkar pilots the Republican Constitution.',
    ambientTerritories: [
      {
        id: 'india-1950',
        name: 'Republic of India (1950)',
        capital: { name: 'New Delhi', point: { lon: 77.2, lat: 28.6 } },
        color: '#0f766e',
        polygon: [
          { lon: 68.5, lat: 23.5 },
          { lon: 74.5, lat: 35.0 },
          { lon: 88.5, lat: 27.5 },
          { lon: 96.0, lat: 28.0 },
          { lon: 92.5, lat: 23.5 },
          { lon: 87.5, lat: 21.8 },
          { lon: 77.5, lat: 8.1 },
          { lon: 72.8, lat: 19.0 },
        ],
      },
    ],
    events: [
      {
        id: 'princely-integration',
        sliceId: 'integration-constitution',
        title: 'Integration of 565 Princely States & Operation Polo (Hyderabad)',
        yearLabel: '1947 – 1948',
        kind: 'battle',
        exams: ['G1', 'G2', 'CGL', 'AP'],
        focus: { lon: 78.5, lat: 17.4 },
        teaser: 'Sardar Patel & V.P. Menon integrate 565 states via Instrument of Accession, Junagadh plebiscite, Kashmir accession & Operation Polo.',
        artImage: '/art/freedom_struggle.jpg',
        artCaption: 'Uniting 565 fragmented princely states into one Republic.',
        battle: {
          attacker: { name: 'Indian Army (Operation Polo)', leader: 'Sardar Patel / Gen. J.N. Chaudhuri', color: '#0f766e', badge: '🇮🇳', origin: { lon: 77.2, lat: 28.6 } },
          defender: { name: 'Hyderabad Nizam & Razakars', leader: 'Mir Osman Ali Khan / Kasim Razvi', color: '#dc2626', badge: '🏰', origin: { lon: 78.5, lat: 17.4 } },
          clashPoint: { lon: 78.5, lat: 17.4 },
          winner: 'attacker',
          outcomeTag: 'Sept 1948: 5-day Operation Polo integrates Hyderabad',
        },
        markers: [
          {
            id: 'junagadh',
            label: 'Junagadh',
            sublabel: 'Feb 1948 Plebiscite',
            point: { lon: 70.5, lat: 21.5 },
            icon: 'crown',
            color: '#0f766e',
            detail: 'Nawab Mahabat Khan III of Hindu-majority coastal Junagadh (Saurashtra, Gujarat) acceded to Pakistan on Aug 15, 1947. After a popular Arzi Hukumat (Samaldas Gandhi) forced the Nawab to flee to Karachi, India held a Feb 20, 1948 plebiscite where 99%+ voted to join India!',
            facts: ['Integrated via Feb 1948 Plebiscite', 'Samaldas Gandhi led the people’s Arzi Hukumat'],
          },
          {
            id: 'kashmir',
            label: 'Jammu & Kashmir',
            sublabel: 'Oct 26, 1947 Instrument of Accession',
            point: { lon: 74.8, lat: 34.1 },
            icon: 'scroll',
            color: '#0369a1',
            sceneType: 'edict',
            detail: 'Initially seeking independence via a Standstill Agreement, Maharaja Hari Singh signed the Instrument of Accession to India on Oct 26, 1947 when Pakistan-backed tribal militias invaded Kashmir Valley — prompting Indian troops to airlift to Srinagar on Oct 27.',
            facts: ['Instrument of Accession signed Oct 26, 1947 by Maharaja Hari Singh', 'Brig. Rajinder Singh & Maj. Somnath Sharma (1st Param Vir Chakra) defended Srinagar'],
          },
        ],
        story: {
          backdrop:
            'The Indian Independence Act 1947 ended British paramountcy, leaving 565 princely states theoretically free to join India, Pakistan, or remain independent — threatening to balkanize India.',
          whatHappened:
            'Deputy PM & Home Minister Sardar Vallabhbhai Patel and States Ministry Secretary V.P. Menon used diplomacy, Privy Purses, and the Instrument of Accession to persuade almost all rulers by August 15, 1947. Three holdouts followed: Junagadh (Nawab fled, plebiscite joined India in Feb 1948), Jammu & Kashmir (Maharaja Hari Singh signed Accession on Oct 26, 1947 after tribal invasion), and Hyderabad (Nizam Mir Osman Ali Khan backed Razakar militia; resolved via 5-day Operation Polo police action in September 1948).',
          whyItMatters:
            'Earned Sardar Patel the title "Iron Man of India" and "Bismarck of India", securing India’s territorial integrity.',
          andhraAngle:
            'Following Salar Jung I’s 19th-century Asaf Jahi administrative modernization, Swami Ramananda Tirtha’s Hyderabad State Congress & peasants of Telangana fought Nizam/Razakar oppression until Operation Polo integrated the state (later merging with Andhra State in 1956).',
        },
        keyFacts: [
          { label: 'Why Operation Polo Happened', value: 'Nizam Mir Osman Ali Khan refused accession, breached the Standstill Agreement via foreign arms/Pakistan loans, and backed Kasim Razvi’s Razakar militia terrorizing rural citizens — triggering India’s 5-day police action (Sept 1948)' },
          { label: 'Architects', value: 'Sardar Vallabhbhai Patel (States Minister) & V.P. Menon (Secretary)' },
          { label: 'Three Holdouts', value: 'Junagadh (Plebiscite) • Kashmir (Instrument of Accession, Oct 1947) • Hyderabad (Operation Polo, Sept 1948)' },
        ],
        personalities: ['Sardar Vallabhbhai Patel', 'V.P. Menon', 'Maharaja Hari Singh', 'Swami Ramananda Tirtha'],
      },
      {
        id: 'ambedkar-constitution',
        sliceId: 'integration-constitution',
        title: 'Dr B.R. Ambedkar & Making of the Constitution',
        yearLabel: '1946 – 1950',
        kind: 'act',
        exams: ['G1', 'G2', 'CGL'],
        focus: { lon: 77.2, lat: 28.6 },
        teaser: 'Drafting Committee Chair Dr B.R. Ambedkar shapes Fundamental Rights, social justice & parliamentary democracy (26 Jan 1950).',
        artImage: '/markers/delhi-ca.jpg',
        artCaption: 'Constituent Assembly crafting the world’s longest written Constitution.',
        markers: [
          {
            id: 'delhi-ca',
            label: 'New Delhi (Parliament)',
            sublabel: 'Constituent Assembly (1946–1949)',
            point: { lon: 77.2, lat: 28.6 },
            icon: 'scroll',
            color: '#1d4ed8',
            sceneType: 'edict',
            detail: 'First met Dec 9, 1946 in Central Hall of Parliament (temporary chair Dr. Sachchidananda Sinha; elected President Dr. Rajendra Prasad Dec 11; Objective Resolution moved by Nehru Dec 13). Dr B.R. Ambedkar chaired the 7-member Drafting Committee (Alladi Krishnaswami Ayyar, K.M. Munshi, N. Gopalaswami Ayyangar, Saadulla, B.L. Mitter/N. Madhava Rau, D.P. Khaitan/T.T. Krishnamachari).',
            facts: ['2 years, 11 months, 18 days across 11 sessions', '395 Articles, 8 Schedules (original) — Adopted Nov 26, 1949'],
          },
        ],
        story: {
          backdrop:
            'Before becoming Law Minister and Chair of the 7-member Drafting Committee, Dr B.R. Ambedkar led Mahad Satyagraha (1927), Kalaram Temple entry, Bahishkrit Hitakarini Sabha, Independent Labour Party, and Scheduled Castes Federation.',
          whatHappened:
            'Elected to the Constituent Assembly and appointed Drafting Committee Chairman on August 29, 1947, Ambedkar steered 2 years, 11 months, and 18 days of debate. He championed Article 32 ("heart and soul of the Constitution"), Article 17 (abolition of untouchability), universal adult franchise, strong federal unity with single citizenship, and Directive Principles — adopted on Nov 26, 1949 and enforced on Jan 26, 1950.',
          whyItMatters:
            'Bridged political democracy ("one man, one vote") with the urgent mission of social and economic democracy.',
        },
        keyFacts: [
          { label: 'Key Dates', value: '1st Meeting: Dec 9, 1946 • Drafting Chair: Aug 29, 1947 • Adopted: Nov 26, 1949 • Enforced: Jan 26, 1950' },
          { label: 'Key Figures', value: 'Dr Rajendra Prasad (President), B.N. Rau (Advisor), Dr B.R. Ambedkar (Drafting Chair)' },
        ],
        personalities: ['Dr B.R. Ambedkar', 'Dr Rajendra Prasad', 'B.N. Rau'],
      },
    ],
  },
  {
    id: 'linguistic-states-1956',
    index: 34,
    era: 'post',
    periodLabel: '1953 – 1956',
    shortYear: '1953–1956',
    headline: 'Linguistic Reorganisation of States (Andhra 1953 → 1956 Act)',
    summary:
      'Potti Sriramulu’s 58-day fast creates Andhra State (1953), triggering the Fazl Ali Commission and the States Reorganisation Act 1956.',
    events: [
      {
        id: 'states-reorg-1956',
        sliceId: 'linguistic-states-1956',
        title: 'Andhra State (1953) & States Reorganisation Act (1956)',
        yearLabel: '1953 – 1956',
        kind: 'act',
        exams: ['G1', 'G2', 'CGL', 'AP'],
        focus: { lon: 78.6, lat: 15.8 },
        teaser: 'First linguistic state (Andhra, Oct 1, 1953, Kurnool capital) → Fazl Ali Commission → 14 States & 6 UTs (Nov 1, 1956).',
        artImage: '/art/freedom_struggle.jpg',
        artCaption: 'Redrawing India’s internal map along linguistic lines.',
        markers: [
          {
            id: 'kurnool',
            label: 'Kurnool',
            sublabel: '1st Capital of Andhra State (1953)',
            point: { lon: 78.0, lat: 15.8 },
            icon: 'crown',
            color: '#d97706',
            detail: 'Under the 1937 Sri Bagh Pact (resolving Coastal Andhra vs Rayalaseema fears), Kurnool was chosen as capital of India’s first linguistic state — Andhra State — inaugurated by Nehru on Oct 1, 1953 with Tanguturi Prakasam as Chief Minister and C.M. Trivedi as Governor (and High Court at Guntur, 1954).',
            facts: ['Oct 1, 1953: Andhra State carved from Madras State (11 districts)', 'Sri Bagh Pact (1937): Capital in Rayalaseema (Kurnool), High Court/University choice'],
          },
          {
            id: 'madras-fast',
            label: 'Madras (Chennai)',
            sublabel: 'Potti Sriramulu’s Fast (1952)',
            point: { lon: 80.3, lat: 13.1 },
            icon: 'spark',
            color: '#dc2626',
            detail: 'At Bulusu Sambamurthy’s house in Mylapore, Madras, Gandhian Potti Sriramulu began a fast-unto-death on Oct 19, 1952 demanding a separate Telugu state; after 58 days, he attained martyrdom on Dec 15, 1952, forcing Nehru’s Dec 19 announcement creating Andhra State.',
            facts: ['58-day fast: Oct 19 – Dec 15, 1952 in Madras', 'Known reverently as "Amarajeevi" Potti Sriramulu'],
          },
          {
            id: 'hyderabad-1956',
            label: 'Hyderabad',
            sublabel: 'Capital of Unified AP (Nov 1, 1956)',
            point: { lon: 78.5, lat: 17.4 },
            icon: 'crown',
            color: '#0f766e',
            detail: 'Following the States Reorganisation Commission (Fazl Ali) and the Feb 20, 1956 Gentlemen’s Agreement (protecting Telangana jobs/Mulki rules & regional council), Andhra State and Telangana districts of Hyderabad State merged into Andhra Pradesh on Nov 1, 1956 with Neelam Sanjiva Reddy as 1st CM.',
            facts: ['Nov 1, 1956: Andhra Pradesh formed (1st CM: Neelam Sanjiva Reddy)', 'Gentlemen’s Agreement (Feb 20, 1956): 60:40 Andhra–Telangana Cabinet ratio'],
          },
        ],
        story: {
          backdrop:
            'Though Congress had backed linguistic provinces since 1920, post-Partition fears led the Dar Commission (1948) and JVP Committee (Nehru, Patel, Pattabhi Sitaramayya, 1949) to oppose immediate linguistic division.',
          whatHappened:
            'In Madras Presidency, the Andhra movement intensified; Gandhian Potti Sriramulu ("Amarajeevi") died after a 58-day fast unto death in December 1952. Nehru immediately announced Andhra State — formed on October 1, 1953 with Kurnool as capital and Tanguturi Prakasam as Chief Minister. This forced the Fazl Ali Commission (with K.M. Panikkar & H.N. Kunzru, 1953–55), leading to the 7th Constitutional Amendment and States Reorganisation Act 1956: creating 14 States and 6 Union Territories (including Andhra Pradesh via the Gentlemen’s Agreement of Feb 1956).',
          whyItMatters:
            'Rather than weakening national unity, linguistic federalism deepened grassroots democracy and administrative efficiency.',
          andhraAngle:
            'Core APPSC topic: Sri Bagh Pact (1937), Potti Sriramulu’s fast, Kurnool capital (1953), Gentlemen’s Agreement (1956), and formation of AP on Nov 1, 1956.',
        },
        keyFacts: [
          { label: 'Committees & Chronology', value: 'S.K. Dar (1948) → JVP (1949) → Visalandhra Mahasabha (1949) → Swami Sitaram’s fast (1951) → Potti Sriramulu’s fast (1952) → Wanchoo Committee (1953) → Andhra State (Oct 1, 1953) → Fazl Ali / SRC (1953–55)' },
          { label: 'First Linguistic State & AP CMs Order', value: 'Andhra State (Oct 1, 1953; Kurnool capital) • AP CM Order: Tanguturi Prakasam → B. Gopala Reddy → Neelam Sanjiva Reddy (1956) → Damodaram Sanjivayya (1st Dalit CM, 1960) → Kasu Brahmananda Reddy → P.V. Narasimha Rao → Tanguturi Anjaiah → N.T. Rama Rao' },
          { label: '1956 Act & Gentlemen’s Pact', value: '14 States & 6 UTs (7th Amendment, 1956) • Gentlemen’s Agreement: 60:40 Cabinet representation (Andhra:Telangana)' },
        ],
        personalities: ['Potti Sriramulu', 'Tanguturi Prakasam', 'Fazl Ali', 'K.M. Panikkar', 'H.N. Kunzru'],
        visualBreakdown: {
          title: 'Post-1956 State Creations (1960–2014)',
          items: [
            { heading: '1960–1966 Reorganisations', detail: 'Bombay split into Maharashtra & Gujarat (1960); Nagaland (1963); Punjab, Haryana & Chandigarh (1966, Shah Commission).', badge: '1960s' },
            { heading: '1971–1975 Himalayan & NE', detail: 'Himachal Pradesh (1971); Manipur, Tripura & Meghalaya (1972); Sikkim full statehood via 36th Amendment (1975).', badge: '1970s' },
            { heading: '1987 & 2000 Creations', detail: 'Mizoram, Arunachal Pradesh & Goa (1987); Chhattisgarh (MP), Uttarakhand (UP) & Jharkhand (Bihar) created in Nov 2000.', badge: '1987–2000' },
            { heading: '2014 Bifurcation', detail: 'Telangana carved out on June 2, 2014 via AP Reorganisation Act 2014.', badge: '2014' },
          ],
        },
      },
    ],
  },
  {
    id: 'post-ind-policy',
    index: 35,
    era: 'post',
    periodLabel: '1947 – 1991+',
    shortYear: '1950s–91+',
    headline: 'Post-Independence Economy, Wars & Foreign Policy',
    summary:
      'Five-Year Plans, Green Revolution, NAM/Panchsheel diplomacy, 1962/1965/1971 wars, 1975 Emergency & 1991 LPG Reforms.',
    events: [
      {
        id: 'economy-foreign-policy',
        sliceId: 'post-ind-policy',
        title: 'India After Independence: Plans, Green Revolution, Wars & 1991 Reforms',
        yearLabel: '1950 – 1991',
        kind: 'act',
        exams: ['G1', 'G2', 'CGL'],
        focus: { lon: 77.2, lat: 28.6 },
        teaser: 'Planning Commission (1950), NAM (1961), Green Revolution (1966), 1962/1965/1971 Wars, 1975 Emergency & 1991 LPG liberalization.',
        artImage: '/art/freedom_struggle.jpg',
        artCaption: 'Building heavy industry, dams, science institutes, and Non-Aligned diplomacy.',
        markers: [
          {
            id: 'bhakra',
            label: 'Bhakra-Nangal / Steel Plants',
            sublabel: 'Temples of Modern India (Bhilai, Rourkela, Durgapur)',
            point: { lon: 76.4, lat: 31.4 },
            icon: 'fort',
            color: '#0f766e',
            detail: 'Nehru called giant multipurpose river dams like Bhakra-Nangal (Sutlej), Hirakud (Mahanadi), Damodar Valley (DVC), and Nagarjuna Sagar (AP) "Temples of Modern India". During the 2nd Five-Year Plan (1956–61, Mahalanobis model), India built three public-sector steel plants: Bhilai (USSR), Rourkela (W. Germany) & Durgapur (UK).',
            facts: ['2nd Plan Steel Plants: Bhilai (USSR), Rourkela (Germany), Durgapur (UK)', '1st IIT established at Kharagpur (1951)'],
          },
          {
            id: 'delhi-nam',
            label: 'New Delhi',
            sublabel: 'Planning Commission (1950) & Panchsheel (1954)',
            point: { lon: 77.2, lat: 28.6 },
            icon: 'scroll',
            color: '#1d4ed8',
            sceneType: 'edict',
            detail: 'From New Delhi, India set up the extra-constitutional Planning Commission (March 15, 1950, PM as ex-officio Chair) and Atomic Energy Commission (Homi Bhabha, 1948), signed the Panchsheel Treaty with China (April 1954), and hosted Afro-Asian & Non-Aligned summits.',
            facts: ['Planning Commission: March 15, 1950 (replaced by NITI Aayog Jan 1, 2015)', '1st NAM Summit: Belgrade (1961) after Bandung (1955)'],
          },
          {
            id: 'nagaur-panchayat',
            label: 'Nagaur & Anand (1959 / 1970)',
            sublabel: 'Panchayati Raj (AP 2nd State) & White Revolution',
            point: { lon: 73.7, lat: 27.2 },
            icon: 'crown',
            color: '#059669',
            detail: 'Acting on the Balwant Rai Mehta Committee (1957), PM Nehru inaugurated India’s first 3-tier Panchayati Raj at Nagaur (Rajasthan) on Oct 2, 1959 — with Andhra Pradesh (Shadnagar, Nov 1959) becoming the 2nd state to implement it! Later came the Ashok Mehta Committee (1977) and constitutional status via the 73rd & 74th Amendments (1992). In Anand (Gujarat), Dr Verghese Kurien launched Operation Flood (White Revolution, 1970).',
            facts: ['Panchayati Raj: Balwant Rai (1957) → Nagaur (Oct 1959) → AP 2nd state (Nov 1959) → Ashok Mehta (1977) → 73rd/74th Amend. (1992)', 'White Revolution (Operation Flood, 1970): Dr Verghese Kurien ("Milkman of India", Amul)'],
          },
        ],
        story: {
          backdrop:
            'Independent India inherited ~16% literacy, stagnant agriculture, Partition refugee crises, and a Cold War world split between the US and USSR.',
          whatHappened:
            'Economically, Nehru adopted a Mixed Economy via the Planning Commission (1950): 1st Plan (1951–56, Harrod-Domar) and 2nd Plan (1956–61, heavy industry/Mahalanobis), alongside 3-tier Panchayati Raj (Nagaur 1959, AP 2nd state). In the 1960s–70s, M.S. Swaminathan drove the Green Revolution and Verghese Kurien launched Operation Flood (White Revolution, 1970); Indira Gandhi enacted 1969 Bank Nationalisation (14 banks) and the 26th Amendment (1971, Abolition of Privy Purses), while citizens led Chipko (1973, Sunderlal Bahuguna & Gaura Devi) and Silent Valley eco-movements. After 1962/1965/1971 wars, the 1975–77 Emergency, and Mandal reservations (1990), P.V. Narasimha Rao & Dr Manmohan Singh ushered in the 1991 LPG reforms.',
          whyItMatters:
            'Essential APPSC G1 Mains foundation connecting Modern History with Indian Economy, Constitutional Amendments, Grassroots Democracy, and International Relations.',
          mainsAngle:
            'Trace India’s post-1947 arc across Nehruvian planning, Panchayati Raj decentralization (Nagaur 1959 → 73rd Amendment), food & dairy self-sufficiency (Green & White Revolutions), 1975 Emergency constitutional safeguards (44th Amendment), and the 1991 LPG shift under Telugu PM P.V. Narasimha Rao.',
        },
        keyFacts: [
          { label: '1st & 2nd Plans', value: '1st (1951–56): Agriculture, Harrod-Domar • 2nd (1956–61): Heavy Industry, Mahalanobis' },
          { label: 'Panchayati Raj Milestones', value: 'Balwant Rai Mehta (1957) → Nagaur, Rajasthan (Oct 2, 1959) → Shadnagar, AP (2nd state, Nov 1959) → Ashok Mehta (1977) → L.M. Singhvi → 73rd & 74th Amendments (1992)' },
          { label: 'Revolutions, Banking & Ecology', value: 'Green Revolution (M.S. Swaminathan) • White Revolution / Operation Flood (Verghese Kurien, 1970) • 14 Banks Nationalised (1969) • 26th Amend. Privy Purses Abolished (1971) • Chipko (1973, Gaura Devi/Sunderlal Bahuguna) • 1991 LPG (P.V. Narasimha Rao)' },
          { label: 'Wars & Goa Liberation', value: 'Operation Vijay (Dec 1961 — Goa, Daman & Diu liberated from Portugal) • 1962 (China) • 1965 (Tashkent 1966) • 1971 (Bangladesh — Shimla 1972)' },
          { label: 'Emergency & Amendments', value: 'National Emergency (1975–77) → 42nd Amendment (1976) & 44th Amendment (1978 safeguards)' },
          { label: 'NAM, Panchsheel & Literature', value: '1954 Panchsheel • 1961 NAM Belgrade (Nehru, Tito, Nasser, Sukarno, Nkrumah) • Nehru’s 1958 "A Bunch of Old Letters"' },
        ],
        personalities: ['Jawaharlal Nehru', 'Lal Bahadur Shastri', 'Indira Gandhi', 'M.S. Swaminathan', 'Verghese Kurien', 'P.V. Narasimha Rao'],
      },
      {
        id: 'indian-art-culture-atlas',
        sliceId: 'post-ind-policy',
        title: 'Indian Art & Culture Atlas: Classical & Folk Dances, Music, Paintings & UNESCO Sites',
        yearLabel: 'Heritage & 1953+',
        kind: 'site',
        exams: ['G1', 'G2', 'CGL', 'AP'],
        focus: { lon: 80.5, lat: 18.5 },
        teaser: '8 Classical Dances & Exponents, Hindustani vs Carnatic Trinity, Folk Dances, Regional Paintings, AP Kalamkari/Kuchipudi & UNESCO Sites.',
        artImage: '/markers/chola-bronze-nataraja.jpg',
        artCaption: 'India’s living Classical Dances, Carnatic & Hindustani music, folk paintings, and UNESCO heritage.',
        markers: [
          {
            id: 'kuchipudi-ap',
            label: 'Kuchipudi, Kalamkari & Kondapalli (AP)',
            sublabel: 'Siddhendra Yogi • Vempati Chinna Satyam • AP GI Crafts',
            point: { lon: 80.9, lat: 16.2 },
            icon: 'temple',
            color: '#be123c',
            detail: 'Kuchipudi (Krishna dist., AP) was systematized by Siddhendra Yogi (Bhama Kalapam) and revived globally by Vedantam Lakshmi Narayana Sastry, Vempati Chinna Satyam & Mallika Sarabhai (famous brass-plate Tarangam!). Andhra’s signature performing & visual arts include Burra Katha (3-person ballad popularized by Padma Shri Sheikh Nazar), Tholu Bommalata (traditional leather shadow puppetry), Srikalahasti (freehand kalam) vs Machilipatnam (block-printed) Kalamkari, Kondapalli wooden toys (Tella Poniki wood), Etikoppaka lacquerware, Lepakshi murals, and Perini Shivatandavam / Dhimsa folk dances.',
            facts: ['Kuchipudi: Siddhendra Yogi (Bhama Kalapam) & Vempati Chinna Satyam • Folk stage: Burra Katha (Nazar) & Tholu Bommalata (leather puppetry)', 'AP GI Crafts: Srikalahasti & Machilipatnam Kalamkari, Kondapalli & Etikoppaka toys'],
          },
          {
            id: 'classical-dances-music',
            label: 'Classical Dances & Music Maestros',
            sublabel: 'Sangeet Natak Akademi (1953) • 8 Dances & Carnatic/Hindustani',
            point: { lon: 79.1, lat: 10.8 },
            icon: 'scroll',
            color: '#9333ea',
            detail: 'Sangeet Natak Akademi (est. 1953) recognizes 8 Classical Dances: Bharatanatyam (TN — Rukmini Devi Arundale, Yamini Krishnamurthy, Mallika Sarabhai), Kathak (N. India — Birju Maharaj), Kathakali & Mohiniyattam (Kerala — Kalamandalam), Kuchipudi (AP — Mallika Sarabhai), Odissi (Odisha — Kelucharan Mohapatra), Manipuri (Manipur — Jhaveri Sisters), and Sattriya (Assam — Srimanta Sankardeva). Music divides into Carnatic (Trinity of Tiruvarur: Tyagaraja, Muthuswami Dikshitar, Syama Sastri; M.S. Subbulakshmi; Veena: Emani Sankara Sastry; Violin: Dr. N. Rajam, Ganesh & Kumaresh, Lalita & Nandini; Flute: T.R. Mahalingam; Mridangam: Ramnad V. Raghavan) and Hindustani (Maihar Gharana — Allauddin Khan, Sitar Ravi Shankar, Sarod Ali Akbar Khan, Surbahar Annapurna Devi; Sarangi: Pt. Ram Narayan & Bundu Khan; Ghazal: Jagjit Singh; Baul mystic folk of Bengal; Talas like Dadra [6 matras] & Teental [16 matras]; Bismillah Khan, Zakir Hussain, Shivkumar Sharma; folk Magudi wind instrument).',
            facts: ['8 Classical Dances: Bharatanatyam, Kathak, Kathakali, Mohiniyattam, Kuchipudi, Odissi, Manipuri, Sattriya (Chhau is 9th Ministry folk/semi-classical)', 'Strings & Wind: Sarangi (Pt. Ram Narayan, Bundu Khan), Surbahar (Annapurna Devi), Violin (N. Rajam, Ganesh-Kumaresh, Lalita-Nandini), Veena (Emani Sankara Sastry), Flute (T.R. Mahalingam), Mridangam (Ramnad V. Raghavan), Ravanhatha & Kamaicha (Rajasthan), Pena (Manipur), Magudi (reed wind)'],
          },
          {
            id: 'folk-paintings-unesco',
            label: 'Folk Paintings, Dances & UNESCO Sites',
            sublabel: 'Madhubani, Warli, Pattachitra, Tanjore & World Heritage',
            point: { lon: 85.9, lat: 26.3 },
            icon: 'temple',
            color: '#d97706',
            detail: 'Key folk/traditional paintings: Madhubani/Mithila (Bihar), Warli (Maharashtra tribal stick art), Pattachitra (Odisha/Bengal), Kalighat (Kolkata), Tanjore (gold-foil, TN), Kalamkari (AP), Phad (Rajasthan) & Gond (MP). Key state folk dances, storytelling & martial arts: Pandavani (Chhattisgarh Mahabharata ballad by Teejan Bai with Tambura/Ektara), Yakshagana (Karnataka), Lavani (Maharashtra), Garba/Dandiya (Gujarat), Bihu (Assam), Rouf (J&K — Rabab & Tumbaknari), Koshan (Ladakh), Kalbelia/Ghoomar (Rajasthan), Fugdi & Mando (Goa), Dhamal (Haryana), Solung & Ponung (Adi tribe, Arunachal Pradesh), Solakia (Mizoram), Baiga dances (Arjun Singh Dhurve, MP), Chhau (OD/JH/WB), Thang-Ta & Sarit Sarak (Manipur martial arts), Kalaripayattu (Kerala martial art). UNESCO Intangible Heritage highlights: Koodiyattam, Kalbelia, Chhau, Sankirtana, Yoga, Kumbh Mela, Durga Puja & Garba. Calendar festivals: Ugadi (Chaitra), Diwali (Kartika), Holi (Phalguna), Lohri (Punjab winter harvest). Landmark UNESCO & temple sites include Ajanta, Ellora, Hampi, Dilwara (Mt. Abu, dedicated to 1st Tirthankara Adinath), Konark, Ramappa & Hoysala temples.',
            facts: ['Folk & Martial Arts: Pandavani (Teejan Bai, Tambura/Ektara), Thang-Ta & Sarit Sarak (Manipur), Kalaripayattu (Kerala), Fugdi/Mando (Goa), Dhamal (HR), Solung/Ponung (Adi, Arunachal), Baiga (Arjun Singh Dhurve), Koshan (Ladakh), Solakia (Mizoram)', 'Festivals & Months: Ugadi & Gudi Padwa (Chaitra) • Diwali (Kartika) • Holi (Phalguna) • Lohri (Punjab) • Mizo Kuts: Chapchar Kut (Mar), Mim Kut (Aug-Sep), Pawl Kut (Dec-Jan) • Wangala (Meghalaya), Nuakhai (Odisha), Ambubachi (Assam), Vishu (Kerala) • Dilwara Jain Temple (Adinath)'],
          },
        ],
        story: {
          backdrop:
            'High-frequency SSC CGL & APPSC Art & Culture unit spanning India’s 8 Classical Dances, Carnatic & Hindustani music traditions, state folk arts, regional painting schools, and UNESCO World Heritage monuments.',
          whatHappened:
            'Built upon Bharata Muni’s Natyashastra and Abhinaya Darpana (Nandikeshvara), India’s 8 classical dances preserve temple-court traditions (from Bharatanatyam & Kuchipudi to Sattriya). Music split around the 13th century into Hindustani (North, Persian influence, 10 Thaats, Khayal/Dhrupad/Thumri) and Carnatic (South, Kriti-centered, 72 Melakarta ragas by Venkatamakhin, Purandara Dasa as "Pitamaha", and the Tiruvarur Trinity). Regional painting schools and GI crafts (Madhubani, Warli, Pattachitra, Kalamkari, Kondapalli) preserve localized storytelling.',
          whyItMatters:
            'Directly covers the highest-repeat Static GK & Culture questions in SSC CGL Tier-I/II alongside APPSC AP Art, Dance & Handicraft syllabus.',
          andhraAngle:
            'Andhra & Telangana Art Highlights: Kuchipudi (Siddhendra Yogi, Vempati Chinna Satyam, Mallika Sarabhai), Burra Katha (Nazar), Tholu Bommalata (leather shadow puppetry), Srikalahasti & Machilipatnam Kalamkari, Kondapalli & Etikoppaka wooden toys, Lepakshi murals, Ramappa Temple (Kakatiya UNESCO site), Tyagaraja & Annamacharya compositions, and Dhimsa / Perini Shivatandavam folk dances.',
        },
        keyFacts: [
          { label: '8 Classical Dances & Exponents', value: 'Bharatanatyam (TN: Rukmini Devi, Balasaraswati) • Kathak (UP/N: Birju Maharaj, Sitara Devi) • Kuchipudi (AP: Vempati Chinna Satyam, Yamini Krishnamurthy, Mallika Sarabhai) • Odissi (Odisha: Kelucharan Mohapatra, Sonal Mansingh) • Kathakali (Kerala: Kalamandalam Gopi) • Mohiniyattam (Kerala: Kalamandalam Kalyanikutty) • Manipuri (Jhaveri Sisters) • Sattriya (Assam: Sankardeva)' },
          { label: 'Music, Gharanas & Instruments', value: 'Maihar Gharana (Allauddin Khan, Sitar: Pt. Ravi Shankar, Surbahar: Annapurna Devi, Sarod: Ali Akbar Khan) • Sarangi (Pt. Ram Narayan, Bundu Khan) • Violin (Dr. N. Rajam, Ganesh & Kumaresh, Lalita & Nandini) • Veena (Emani Sankara Sastry) • Flute (Hariprasad Chaurasia, T.R. Mahalingam) • Mridangam (Ramnad V. Raghavan) • Shehnai (Bismillah Khan) • Tabla (Zakir Hussain) • Santoor (Shivkumar Sharma) • Wind: Magudi • Ghazal: Jagjit Singh • Carnatic: M.S. Subbulakshmi' },
          { label: 'Folk Dances, Martial Arts & Calendar', value: 'Folk: Pandavani (Tambura/Ektara), Fugdi & Mando (Goa), Dhamal (Haryana), Solung & Ponung (Adi, Arunachal), Baiga (Arjun Singh Dhurve), Koshan (Ladakh), Solakia (Mizoram), Yakshagana (KA), Lavani (MH), Chhau (OD/JH/WB), Burra Katha & Tholu Bommalata (AP) • Martial: Thang-Ta & Sarit Sarak (Manipur), Kalaripayattu (Kerala) • Months: Ugadi (Chaitra), Diwali (Kartika), Holi (Phalguna), Lohri (Punjab)' },
        ],
        personalities: ['Siddhendra Yogi', 'Vempati Chinna Satyam', 'Rukmini Devi Arundale', 'Pt. Birju Maharaj', 'Tyagaraja', 'Ustad Bismillah Khan', 'Pt. Ravi Shankar'],
        visualBreakdown: {
          title: 'Quick Revision Matrix: Classical Arts & Crafts',
          items: [
            { heading: '8 Classical Dances', detail: 'Bharatanatyam, Kathak, Kuchipudi, Odissi, Kathakali, Mohiniyattam, Manipuri, Sattriya.', badge: 'SNA 1953' },
            { heading: 'Carnatic vs Hindustani', detail: 'Carnatic: Purandara Dasa + Trinity (Tyagaraja, Dikshitar, Syama Sastri); Hindustani: Amir Khusrau, Tansen, Gharanas.', badge: 'Music' },
            { heading: 'Folk, Martial & Calendar', detail: 'Pandavani, Fugdi/Mando, Dhamal, Solung/Ponung, Baiga, Koshan, Solakia; Thang-Ta, Sarit Sarak, Kalaripayattu; Chaitra/Kartika/Phalguna.', badge: 'Folk' },
            { heading: 'AP Crafts & Performing Arts', detail: 'Burra Katha, Tholu Bommalata, Kondapalli & Etikoppaka toys, Kalamkari, Kuchipudi, Dhimsa & Perini.', badge: 'AP / TG' },
          ],
        },
      },
    ],
  },
  {
    id: 'andhra-1969-2014',
    index: 36,
    era: 'post',
    periodLabel: '1969 – 2014',
    shortYear: '1969–2014',
    headline: 'Andhra & Telangana: Mulki Agitations, Art. 371D & 2014 Bifurcation',
    summary:
      'From 1969 Separate Telangana & 1972 Jai Andhra movements to the 1973 Six-Point Formula (Article 371D/E) and the AP Reorganisation Act 2014.',
    events: [
      {
        id: 'ap-telangana-bifurcation',
        sliceId: 'andhra-1969-2014',
        title: '1969–2014 Andhra & Telangana Agitations, Six-Point Formula & Reorganisation Act',
        yearLabel: '1969 – 2014',
        kind: 'act',
        exams: ['G1', 'G2', 'AP'],
        focus: { lon: 79.6, lat: 16.8 },
        teaser: '1969 Mulki Agitation → 1972 Jai Andhra → 1973 Six-Point Formula (32nd Amend, Art. 371D) → AP Reorganisation Act 2014.',
        artImage: '/markers/hyderabad-1956.jpg',
        artCaption: 'Post-1956 regional movements culminating in June 2, 2014 bifurcation.',
        markers: [
          {
            id: 'telangana-1969',
            label: 'Hyderabad / Osmania (1969)',
            sublabel: 'Separate Telangana Agitation • Mulki Rules',
            point: { lon: 78.5, lat: 17.4 },
            icon: 'spark',
            color: '#be123c',
            detail: 'Sparked in January 1969 at Kothagudem/Osmania University over alleged violations of the 1956 Gentlemen’s Agreement & Mulki Rules (reserving non-gazetted Telangana jobs). Led by Telangana Praja Samithi (Marri Channa Reddy, Konda Laxman Bapuji), forcing Indira Gandhi’s 8-Point Formula (April 1969).',
            facts: ['360+ students died in 1969–70 agitation; TPS won 10/14 Lok Sabha seats in 1971', 'PM Indira Gandhi announced 8-Point Plan (Apr 1969) & 5-Point Formula (Nov 1972)'],
          },
          {
            id: 'jai-andhra-1972',
            label: 'Vijayawada / Coastal AP (1972)',
            sublabel: 'Jai Andhra Movement (Kakani Venkata Ratnam)',
            point: { lon: 80.6, lat: 16.5 },
            icon: 'spark',
            color: '#ea580c',
            detail: 'When the Supreme Court upheld the Nizam-era Mulki Rules in October 1972 (making Coastal/Rayalaseema people non-locals in their own state capital), massive counter-agitations erupted across Coastal Andhra & Rayalaseema under Kakani Venkata Ratnam & B.V. Subba Reddy, prompting President’s Rule (Jan 1973).',
            facts: ['Triggered by Oct 1972 SC verdict upholding Mulki Rules', 'Led to resignation of PV Narasimha Rao ministry & President’s Rule (1973)'],
          },
          {
            id: 'article-371d',
            label: 'Six-Point Formula & Art. 371D/E (1973)',
            sublabel: '32nd Constitutional Amendment • Central University',
            point: { lon: 78.3, lat: 17.5 },
            icon: 'scroll',
            color: '#0f766e',
            detail: 'Brokered in Sept 1973 to pacify both regions, the Six-Point Formula abolished Mulki Rules & Regional Committee while enacting the 32nd Constitutional Amendment (1973): adding Article 371D (equitable zonal opportunities in public employment & education across 6 Zones + AP Administrative Tribunal) and Article 371E (Central University at Hyderabad).',
            facts: ['32nd Amendment Act 1973 inserted Articles 371D & 371E', 'Followed later by 1985 G.O. 610 (Jayabharat Reddy Committee)'],
          },
          {
            id: 'ap-reorg-2014',
            label: 'Amaravati & Polavaram (2014 Act)',
            sublabel: 'AP Reorganisation Act (June 2, 2014 bifurcation)',
            point: { lon: 80.5, lat: 16.5 },
            icon: 'crown',
            color: '#1d4ed8',
            detail: 'Following the 2009 fast, Srikrishna Committee (2010), Sakala Janula Samme & Million March, Parliament enacted the Andhra Pradesh Reorganisation Act 2014 (effective June 2, 2014). Hyderabad served as joint capital for 10 years (till June 2, 2024); Polavaram was declared a National Project, Schedules IX & X divided PSUs/institutions, and AP chose Amaravati as its capital region.',
            facts: ['Appointed Day: June 2, 2014 (Telangana became 29th state; 17 MP / 119 MLA seats)', 'Residuary AP: 13 districts (now 26), 25 MP / 175 MLA seats; Section 90 Polavaram National Project'],
          },
        ],
        story: {
          backdrop:
            'Although unified Andhra Pradesh formed on Nov 1, 1956 via the Gentlemen’s Agreement, disputes soon surfaced over Mulki safeguards, river waters, and regional fiscal surpluses.',
          whatHappened:
            'Two mirror-image agitations rocked the state: the 1969 Separate Telangana Movement (Telangana Praja Samithi) demanding Mulki compliance, followed by the 1972 Jai Andhra Movement across Coastal Andhra/Rayalaseema after the Supreme Court upheld Mulki rules. Central mediation produced the 1973 Six-Point Formula and 32nd Amendment (Articles 371D & 371E). Decades later, after Girglani Commission findings (2001) and the 2009–2013 mass movement (Justice Srikrishna Committee 2010), Parliament passed the AP Reorganisation Act 2014 — creating Telangana on June 2, 2014 while setting transition provisions (Schedules IX & X, joint capital for 10 years, Polavaram National Project, and new capital Amaravati).',
          whyItMatters:
            'Compulsory core syllabus for APPSC Group 1 Mains & Group 2 Mains (Paper II — AP History & Bifurcation Challenges).',
          andhraAngle:
            'Key APPSC Mains topics: Gentlemen’s Agreement (1956) → 1969 Telangana agitation → 1972 Jai Andhra → 32nd Amendment Art. 371D/E (Six-Point Formula) → Srikrishna Committee’s 6 options → AP Reorganisation Act 2014 (Schedules IX/X, Polavaram, Special Category/revenue deficit).',
          mainsAngle:
            'Examine constitutional asymmetry under Article 371D, post-bifurcation asset/liability division under the 9th & 10th Schedules, and residuary Andhra Pradesh’s capital & industrial reconstruction.',
        },
        keyFacts: [
          { label: 'Constitutional Bridge', value: '1956 Gentlemen’s Agreement → 1969 (8-Point) → 1973 Six-Point Formula (32nd Amendment: Art. 371D & 371E)' },
          { label: 'Bifurcation Facts & CM Order', value: 'Srikrishna Committee (Feb–Dec 2010) • Parliament Bill passed Feb 2014 • Appointed Day: June 2, 2014 • Ex-CM order: Damodaram Sanjivaiah → Kasu Brahmananda Reddy → P.V. Narasimha Rao → Tanguturi Anjaiah' },
          { label: 'Seat Split & Schedules', value: 'Telangana: 17 LS, 119 MLA | AP: 25 LS, 175 MLA • Schedule IX (PSUs/Corps) & Schedule X (Training Inst.)' },
        ],
        personalities: ['Marri Channa Reddy', 'Kasu Brahmananda Reddy', 'Kakani Venkata Ratnam', 'P.V. Narasimha Rao', 'Justice B.N. Srikrishna'],
        visualBreakdown: {
          title: 'AP Constitutional & Bifurcation Milestones (1956–2014)',
          items: [
            { heading: '1969 Telangana & 8-Point Plan', detail: 'Mulki violations spark Osmania/Kothagudem stir; Marri Channa Reddy’s TPS sweeps 1971 Lok Sabha seats.', badge: '1969' },
            { heading: '1972 Jai Andhra Movement', detail: 'SC Mulki verdict triggers Coastal/Rayalaseema shutdown (Kakani Venkata Ratnam) → President’s Rule (Jan 1973).', badge: '1972' },
            { heading: 'Six-Point Formula (32nd Amend.)', detail: 'Added Art. 371D (6-Zone Presidential Order 1975) & Art. 371E (Central Univ. of Hyderabad).', badge: '1973' },
            { heading: 'AP Reorganisation Act 2014', detail: 'June 2, 2014 bifurcation; Hyderabad 10-yr common capital; Polavaram National Project (Sec. 90); Schedule IX & X.', badge: '2014' },
          ],
        },
      },
    ],
  },
];

