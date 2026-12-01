"use client";

import React, { useState } from "react";
import { 
  Search, 
  MapPin, 
  Clock, 
  Stethoscope, 
  CheckCircle2, 
  AlertCircle,
  FileText,
  ClipboardList,
  Filter,
  X,
  ChevronDown,
  ChevronRight,
  Check
} from "lucide-react";
import { cn } from "@/lib/utils";

// --- FULL BENGALURU TERRITORY DATA ---
const TERRITORIES = [
  {
    microArea: "BLR-01 — Jayanagar",
    subLocalities: [
      "1st Block: Ashoka Pillar Road, Byrasandra border, Siddapura",
      "2nd Block: Someshwara Nagar, 10th Main Road, Siddapura Gate",
      "3rd Block & 3rd Block East: Madhavan Park, NMKRV College Road, 11th Main",
      "4th Block (Commercial Core): 4th Block BDA Complex, 8th Main, 11th Main (Pattabhirama Nagar)",
      "4th 'T' Block: Tilak Nagar, Sanjay Gandhi Hospital vicinity, 18th Main",
      "5th Block: 36th Cross, 38th Cross, 40th Cross, 9th Main Road",
      "6th Block: K.R. Road stretch, 32nd Cross, Yediyur Lake periphery",
      "7th Block: Kanakapura Road junction, 8th Main Road",
      "8th Block: Jayanagar East, Sangam Circle, 8th Block Park",
      "9th Block: Ragigudda Temple road, East End Main Road, 18th Main"
    ]
  },
  {
    microArea: "BLR-02 — JP Nagar",
    subLocalities: [
      "Phase 1: 15th Cross Road, 24th Main Road, Oxford College vicinity",
      "Phase 2: Outer Ring Road belt, LIC Colony, 14th Main",
      "Phase 3: Underpass junction, 24th Main, 9th Cross",
      "Phase 4 (Dollars Colony): Sheshadri Puram College area, 2nd Main",
      "Phase 5: Dhanvantari Hospital road, 13th Main",
      "Phase 6: Sarakki Gate, Jaraganahalli, Rose Garden Road",
      "Phase 7: Brigade Millennium road, Puttenahalli Lake stretch, Kothnur Main Road",
      "Phase 8 & 9: Avalahalli, Jambusavalu, Royal Park Residency, Anjanapura Link Road"
    ]
  },
  {
    microArea: "BLR-03 — Malleswaram",
    subLocalities: [
      "Malleswaram Central (Lower Crosses): 1st to 7th Cross (Sampige Road & Margosa Road)",
      "Malleswaram Central (Upper Crosses): 8th to 18th Cross (Canara Union, 15th Cross Bus Stop)",
      "Malleswaram West: 17th Cross West, Malleswaram Railway Station Road",
      "Margosa Road Belt: Kadu Malleshwara Temple surroundings, 8th Main",
      "Vyalikaval & Swimming Pool Extension: 11th Cross Vyalikaval, Guttahalli Main Road"
    ]
  },
  {
    microArea: "BLR-04 — Basavanagudi",
    subLocalities: [
      "Gandhi Bazaar: Market Street, DVG Road, Tagore Circle",
      "Bull Temple Belt: Bugle Rock Road, Dodda Ganesha Temple Road",
      "N.R. Colony: 4th Main, Ashok Nagar, Netkallappa Circle",
      "Shankarapuram: Rangarao Road, Uttaradi Mutt Road",
      "Tata Silk Farm & Thyagarajanagar: 1st to 7th Cross Thyagarajanagar, K.R. Road"
    ]
  },
  {
    microArea: "BLR-05 — Banashankari (BSK)",
    subLocalities: [
      "BSK 1st Stage: Srinagar, Hanumanthanagar, Bank Colony",
      "BSK 2nd Stage: 27th Cross, BSK BDA Complex, Monotype Circle, 100 Feet Ring Road",
      "BSK 3rd Stage: Kathriguppe Circle, Kamakya Theatre junction, Hosakerehalli, ITI Layout, Srinivasanagar",
      "BSK 6th Stage: Further extension blocks (1st to 11th Block), Vajarahalli link"
    ]
  },
  {
    microArea: "BLR-06 — Rajajinagar",
    subLocalities: [
      "1st & 2nd Block: Rajajinagar Entrance, Dr. Rajkumar Road stretch",
      "3rd & 4th Block: Navrang Circle, 10th Main, Bashyam Circle",
      "5th & 6th Block: E-Block, 59th Cross, West of Chord Road",
      "Mahalakshmi Layout Border: ISKCON Temple road, Chord Road industrial belt"
    ]
  },
  {
    microArea: "BLR-07 — Koramangala",
    subLocalities: [
      "1st & 2nd Block: Wipro Park vicinity, Jakkasandra Extension",
      "3rd & 4th Block: 80 Feet Road corridor, Maharaja Signal, 100 Feet Road junction",
      "5th Block: Jyoti Nivas College (JNC) Road, 1st A Cross, 5th Block Club Road",
      "6th, 7th & 8th Block: Bethany High School area, Sony World Signal, Koramangala Indoor Stadium",
      "ST Bed & NGV: ST Bed Layout, National Games Village Complex"
    ]
  },
  {
    microArea: "BLR-08 — Indiranagar",
    subLocalities: [
      "Stage 1: 100 Feet Road corridor, 12th Main Road, 6th Main Road",
      "Stage 2: CMH Road (Chinmaya Mission Hospital Rd), 80 Feet Road, Double Road",
      "Defence Colony: 1st to 6th Main, HAL 2nd Stage link",
      "HAL 2nd & 3rd Stage: Old Airport Road border, Kodihalli, Doopanahalli"
    ]
  },
  {
    microArea: "BLR-09 — HSR Layout",
    subLocalities: [
      "Sector 1 & 2: 27th Main Road, Agara Lake fringe",
      "Sector 3 & 4: 14th Main, 19th Main Road, BDA Complex area",
      "Sector 5, 6 & 7: CPWD Quarters, Parangipalya, Teachers Colony, Silk Board border"
    ]
  },
  {
    microArea: "BLR-10 — BTM Layout",
    subLocalities: [
      "BTM 1st Stage: 100 Feet Road, Outer Ring Road, Tavarekere Main Road",
      "BTM 2nd Stage: Udupi Garden Signal, 16th Main Road, 7th Cross, Kuvempunagar",
      "Madiwala Fringe: Maruthi Nagar, Total Mall junction, Ayyappa Temple Road"
    ]
  }
];

const LOG_DATA = [
  {
    id: "1",
    entityCode: "BLR-01|HCP|001",
    microAreaCode: "BLR-01",
    date: "Today",
    time: "Today, 11:10 AM",
    doctorName: "Dr. Sarah Wilson",
    type: "DOCTOR VISIT REPORT",
    mrName: "Meera V.",
    location: "City General Hospital, Jayanagar",
    subLocality: "4th Block (Commercial Core): 4th Block BDA Complex, 8th Main, 11th Main (Pattabhirama Nagar)",
    role: "Doctor",
    samples: "50x Dravya-Cardio (Trial Pack)",
    discussion: "30-day efficacy study & patient outcomes",
    feedback: "Highly positive. Willing to switch 5 patients to trial.",
    competitor: "Currently prescribing Brand X, but unhappy with recent price hike.",
    nextSteps: "Follow up in 14 days with trial results."
  },
  {
    id: "2",
    entityCode: "BLR-04|CHM|001",
    microAreaCode: "BLR-04",
    date: "Yesterday",
    time: "Yesterday, 03:45 PM",
    doctorName: "Trust Chemists & Druggists",
    type: "CHEMIST STOCK REPORT",
    mrName: "Rajesh K.",
    location: "Gandhi Bazaar Main Rd, Basavanagudi",
    subLocality: "Gandhi Bazaar: Market Street, DVG Road, Tagore Circle",
    role: "Chemist",
    samples: "Restocked 20x Dravya-Gastro",
    discussion: "Checking inventory levels and outstanding payments.",
    feedback: "Good movement of gastro range. Payment cleared.",
    competitor: "Brand Y offering 15% extra margin on bulk orders.",
    nextSteps: "Send digital invoice and schedule next stock check for month-end."
  },
  {
    id: "3",
    entityCode: "BLR-05|HCP|014",
    microAreaCode: "BLR-05",
    date: "Sep 02",
    time: "Sep 02, 09:30 AM",
    doctorName: "Dr. Kiran Kumar",
    type: "DOCTOR VISIT REPORT",
    mrName: "Rahul M.",
    location: "Kiran Care Clinic, Hanumanthnagar",
    subLocality: "BSK 1st Stage: Srinagar, Hanumanthanagar, Bank Colony",
    role: "Doctor",
    samples: "None left (Doctor unavailable)",
    discussion: "Routine follow-up attempt",
    feedback: "Doctor was in emergency surgery. Met receptionist only to drop literature.",
    competitor: "N/A",
    nextSteps: "Reschedule visit for next Tuesday morning."
  },
  {
    id: "4",
    entityCode: "BLR-05|HCP|015",
    microAreaCode: "BLR-05",
    date: "Sep 01",
    time: "Sep 01, 10:15 AM",
    doctorName: "Dr. Anil Shah",
    type: "DOCTOR VISIT REPORT",
    mrName: "Meera V.",
    location: "Shah Medical Center, Srinagar",
    subLocality: "BSK 1st Stage: Srinagar, Hanumanthanagar, Bank Colony",
    role: "Doctor",
    samples: "10x Dravya-Neuro",
    discussion: "Detailed new neuro-protectant line.",
    feedback: "Interested in the clinical trial data.",
    competitor: "Brand Z is currently preferred.",
    nextSteps: "Email detailed clinical PDFs to doctor's personal ID."
  },
  {
    id: "5",
    entityCode: "BLR-03|HCP|042",
    microAreaCode: "BLR-03",
    date: "Today",
    time: "Today, 09:15 AM",
    doctorName: "Dr. Ramesh (Cardiologist)",
    type: "DOCTOR VISIT REPORT",
    mrName: "Karthik R.",
    location: "HeartCare Clinic, Malleswaram",
    subLocality: "Malleswaram Central (Lower Crosses): 1st to 7th Cross (Sampige Road & Margosa Road)",
    role: "Doctor",
    samples: "30x Dravya-Cardio Plus",
    discussion: "Efficacy of new beta-blockers.",
    feedback: "Impressed with the reduced side effects profile.",
    competitor: "Using Brand A currently.",
    nextSteps: "Provide detailed case studies next week."
  },
  {
    id: "6",
    entityCode: "BLR-02|CHM|019",
    microAreaCode: "BLR-02",
    date: "Today",
    time: "Today, 02:30 PM",
    doctorName: "Apollo Pharmacy",
    type: "CHEMIST STOCK REPORT",
    mrName: "Sneha P.",
    location: "15th Cross, JP Nagar",
    subLocality: "Phase 1: 15th Cross Road, 24th Main Road, Oxford College vicinity",
    role: "Chemist",
    samples: "Restocked 50x Dravya-Cold",
    discussion: "Seasonal demand check.",
    feedback: "Fast moving items are running out quickly.",
    competitor: "Local brands are pushing heavy discounts.",
    nextSteps: "Ensure expedited delivery for next batch."
  },
  {
    id: "7",
    entityCode: "BLR-06|HCP|088",
    microAreaCode: "BLR-06",
    date: "Yesterday",
    time: "Yesterday, 11:45 AM",
    doctorName: "Dr. Kavitha (Pediatrician)",
    type: "DOCTOR VISIT REPORT",
    mrName: "Rahul M.",
    location: "Kavitha Child Care, Rajajinagar",
    subLocality: "3rd & 4th Block: Navrang Circle, 10th Main, Bashyam Circle",
    role: "Doctor",
    samples: "20x Dravya-Kids Syrup",
    discussion: "Taste and palatability of the new syrup.",
    feedback: "Parents are giving good feedback on the flavor.",
    competitor: "Brand B syrup is slightly cheaper.",
    nextSteps: "Drop off more samples for the weekend clinic."
  },
  {
    id: "8",
    entityCode: "BLR-09|HCP|023",
    microAreaCode: "BLR-09",
    date: "Yesterday",
    time: "Yesterday, 04:20 PM",
    doctorName: "Dr. Suneel (Orthopedics)",
    type: "DOCTOR VISIT REPORT",
    mrName: "Rajesh K.",
    location: "Bone & Joint Center, HSR Layout",
    subLocality: "Sector 1 & 2: 27th Main Road, Agara Lake fringe",
    role: "Doctor",
    samples: "None left",
    discussion: "Could not meet.",
    feedback: "Clinic was closed unexpectedly due to personal emergency.",
    competitor: "Unknown",
    nextSteps: "Call reception to re-book appointment."
  },
  {
    id: "9",
    entityCode: "BLR-10|HCP|104",
    microAreaCode: "BLR-10",
    date: "This Week",
    time: "Mon, 10:00 AM",
    doctorName: "Dr. Pradeep (General Physician)",
    type: "DOCTOR VISIT REPORT",
    mrName: "Meera V.",
    location: "Pradeep Clinic, BTM Layout",
    subLocality: "BTM 1st Stage: 100 Feet Road, Outer Ring Road, Tavarekere Main Road",
    role: "Doctor",
    samples: "15x Dravya-Gastro",
    discussion: "Usage in acute acidity cases.",
    feedback: "Will prescribe to next 10 patients to observe results.",
    competitor: "Heavily reliant on standard market leader.",
    nextSteps: "Check prescription conversion rate next Monday."
  },
  {
    id: "10",
    entityCode: "BLR-08|CHM|045",
    microAreaCode: "BLR-08",
    date: "This Week",
    time: "Mon, 01:15 PM",
    doctorName: "MedPlus",
    type: "CHEMIST STOCK REPORT",
    mrName: "Karthik R.",
    location: "100ft Road, Indiranagar",
    subLocality: "Stage 1: 100 Feet Road corridor, 12th Main Road, 6th Main Road",
    role: "Chemist",
    samples: "Visual aid presentation only",
    discussion: "New product launch awareness.",
    feedback: "Agreed to keep 5 units on display.",
    competitor: "Competitor representatives visited same day.",
    nextSteps: "Deliver the 5 display units tomorrow."
  },
  {
    id: "11",
    entityCode: "BLR-07|HCP|055",
    microAreaCode: "BLR-07",
    date: "This Week",
    time: "Tue, 11:30 AM",
    doctorName: "Dr. Ananya (Dermatologist)",
    type: "DOCTOR VISIT REPORT",
    mrName: "Sneha P.",
    location: "Skin Glow Clinic, Koramangala",
    subLocality: "5th Block: Jyoti Nivas College (JNC) Road, 1st A Cross, 5th Block Club Road",
    role: "Doctor",
    samples: "40x Dravya-Derma Cream",
    discussion: "Application for eczema.",
    feedback: "Very interested in the steroid-free composition.",
    competitor: "Using imported brands mostly.",
    nextSteps: "Share published clinical trial links via WhatsApp."
  },
  {
    id: "12",
    entityCode: "BLR-04|HCP|029",
    microAreaCode: "BLR-04",
    date: "This Week",
    time: "Tue, 03:00 PM",
    doctorName: "Dr. Vikram (Neurologist)",
    type: "DOCTOR VISIT REPORT",
    mrName: "Rahul M.",
    location: "Brain Health Center, Basavanagudi",
    subLocality: "N.R. Colony: 4th Main, Ashok Nagar, Netkallappa Circle",
    role: "Doctor",
    samples: "10x Dravya-Neuro Plus",
    discussion: "Long-term usage safety.",
    feedback: "Requested more data on liver toxicity.",
    competitor: "Brand C has strong loyalty here.",
    nextSteps: "Provide medical affairs document on liver safety."
  },
  {
    id: "13",
    entityCode: "BLR-01|HCP|082",
    microAreaCode: "BLR-01",
    date: "This Week",
    time: "Wed, 10:45 AM",
    doctorName: "Dr. Neha (Gynecologist)",
    type: "DOCTOR VISIT REPORT",
    mrName: "Meera V.",
    location: "Women's Clinic, Jayanagar",
    subLocality: "3rd Block & 3rd Block East: Madhavan Park, NMKRV College Road, 11th Main",
    role: "Doctor",
    samples: "25x Dravya-Iron Supplements",
    discussion: "Pregnancy anemia management.",
    feedback: "Loves the new formulation, less gastric irritation.",
    competitor: "Shifted away from Brand D due to side effects.",
    nextSteps: "Ensure nearby chemists are fully stocked."
  },
  {
    id: "14",
    entityCode: "BLR-06|CHM|031",
    microAreaCode: "BLR-06",
    date: "This Week",
    time: "Wed, 05:30 PM",
    doctorName: "Wellness Chemist",
    type: "CHEMIST STOCK REPORT",
    mrName: "Rajesh K.",
    location: "Main Road, Rajajinagar",
    subLocality: "1st & 2nd Block: Rajajinagar Entrance, Dr. Rajkumar Road stretch",
    role: "Chemist",
    samples: "None",
    discussion: "Stock shortage complaint.",
    feedback: "Distributor hasn't delivered last week's order.",
    competitor: "N/A",
    nextSteps: "Escalate to regional distributor immediately."
  },
  {
    id: "15",
    entityCode: "BLR-03|HCP|112",
    microAreaCode: "BLR-03",
    date: "This Month",
    time: "Sep 05, 09:40 AM",
    doctorName: "Dr. Sanjay (ENT)",
    type: "DOCTOR VISIT REPORT",
    mrName: "Karthik R.",
    location: "Clear ENT Clinic, Malleswaram",
    subLocality: "Vyalikaval & Swimming Pool Extension: 11th Cross Vyalikaval, Guttahalli Main Road",
    role: "Doctor",
    samples: "15x Dravya-Allergy Drops",
    discussion: "Seasonal rhinitis cases.",
    feedback: "Good response in pediatric patients.",
    competitor: "Brand E drops are standard.",
    nextSteps: "Follow up end of month for repeat samples."
  },
  {
    id: "16",
    entityCode: "BLR-02|HCP|044",
    microAreaCode: "BLR-02",
    date: "This Month",
    time: "Sep 06, 12:20 PM",
    doctorName: "Dr. Meenakshi (Endocrinologist)",
    type: "DOCTOR VISIT REPORT",
    mrName: "Sneha P.",
    location: "Diabetes Care, JP Nagar",
    subLocality: "Phase 6: Sarakki Gate, Jaraganahalli, Rose Garden Road",
    role: "Doctor",
    samples: "20x Dravya-Dia Care",
    discussion: "HbA1c reduction over 3 months.",
    feedback: "Patient compliance is high due to pill size.",
    competitor: "Using multiple combinations.",
    nextSteps: "Invite to upcoming CME event."
  },
  {
    id: "17",
    entityCode: "BLR-06|HCP|158",
    microAreaCode: "BLR-06",
    date: "This Month",
    time: "Sep 08, 04:10 PM",
    doctorName: "Dr. Arvind (Oncologist)",
    type: "DOCTOR VISIT REPORT",
    mrName: "Rahul M.",
    location: "Hope Cancer Institute, Rajajinagar",
    subLocality: "5th & 6th Block: E-Block, 59th Cross, West of Chord Road",
    role: "Doctor",
    samples: "Literature only",
    discussion: "Supportive care products.",
    feedback: "Very busy, brief 2-minute meeting.",
    competitor: "N/A",
    nextSteps: "Schedule a proper sit-down next month."
  },
  {
    id: "18",
    entityCode: "BLR-10|HCP|076",
    microAreaCode: "BLR-10",
    date: "This Month",
    time: "Sep 10, 10:00 AM",
    doctorName: "Dr. Pooja (General Physician)",
    type: "DOCTOR VISIT REPORT",
    mrName: "Meera V.",
    location: "Family Health, BTM Layout",
    subLocality: "BTM 2nd Stage: Udupi Garden Signal, 16th Main Road, 7th Cross, Kuvempunagar",
    role: "Doctor",
    samples: "25x Dravya-Fever Relief",
    discussion: "Viral fever protocols.",
    feedback: "Regular prescriber, happy with results.",
    competitor: "Brand F is trying to enter the clinic.",
    nextSteps: "Maintain strong relationship, regular visits."
  },
  {
    id: "19",
    entityCode: "BLR-09|HCP|091",
    microAreaCode: "BLR-09",
    date: "This Month",
    time: "Sep 11, 11:30 AM",
    doctorName: "Dr. Kishore (Cardiologist)",
    type: "DOCTOR VISIT REPORT",
    mrName: "Rajesh K.",
    location: "Heart Center, HSR Layout",
    subLocality: "Sector 3 & 4: 14th Main, 19th Main Road, BDA Complex area",
    role: "Doctor",
    samples: "None",
    discussion: "Doctor refused to meet.",
    feedback: "Strict 'No MR' policy instituted this month.",
    competitor: "Unknown",
    nextSteps: "Discuss alternate engagement strategy with ASM."
  },
  {
    id: "20",
    entityCode: "BLR-08|HCP|027",
    microAreaCode: "BLR-08",
    date: "This Month",
    time: "Sep 12, 01:45 PM",
    doctorName: "Dr. Lakshmi (Pediatrician)",
    type: "DOCTOR VISIT REPORT",
    mrName: "Karthik R.",
    location: "Kids Clinic, Indiranagar",
    subLocality: "Stage 2: CMH Road (Chinmaya Mission Hospital Rd), 80 Feet Road, Double Road",
    role: "Doctor",
    samples: "30x Dravya-Vits Drops",
    discussion: "Routine immunizations and supplements.",
    feedback: "Will recommend to new mothers.",
    competitor: "Brand G is deeply entrenched.",
    nextSteps: "Track pharmacy sales in CMH road."
  },
  {
    id: "21",
    entityCode: "BLR-07|CHM|011",
    microAreaCode: "BLR-07",
    date: "This Month",
    time: "Sep 14, 05:00 PM",
    doctorName: "Care Pharmacy",
    type: "CHEMIST STOCK REPORT",
    mrName: "Sneha P.",
    location: "Wipro Park Road, Koramangala",
    subLocality: "1st & 2nd Block: Wipro Park vicinity, Jakkasandra Extension",
    role: "Chemist",
    samples: "Stock Audit",
    discussion: "Checking expiry dates.",
    feedback: "Removed 5 near-expiry units.",
    competitor: "N/A",
    nextSteps: "Process replacement for the 5 units."
  },
  {
    id: "22",
    entityCode: "BLR-04|HCP|133",
    microAreaCode: "BLR-04",
    date: "This Month",
    time: "Sep 15, 03:20 PM",
    doctorName: "Dr. Siddharth (Orthopedics)",
    type: "DOCTOR VISIT REPORT",
    mrName: "Rahul M.",
    location: "OrthoCare, Basavanagudi",
    subLocality: "Tata Silk Farm & Thyagarajanagar: 1st to 7th Cross Thyagarajanagar, K.R. Road",
    role: "Doctor",
    samples: "20x Dravya-Joint Relief",
    discussion: "Pain management post-surgery.",
    feedback: "Good efficacy, will continue prescribing.",
    competitor: "Brand H is used for severe cases.",
    nextSteps: "Introduce the stronger variant next visit."
  }
];

export default function ActivityLogPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTimeFilter, setActiveTimeFilter] = useState("Today");
  const [selectedRole, setSelectedRole] = useState("Doctor");
  const [selectedLogId, setSelectedLogId] = useState(LOG_DATA[0].id);
  
  // Filter Modal States
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [selectedSubLocalities, setSelectedSubLocalities] = useState<string[]>([]);
  const [activeMicroArea, setActiveMicroArea] = useState(TERRITORIES[0].microArea);

  // Filter Logic
  const filteredLogs = LOG_DATA.filter(log => {
    const matchesRole = log.role === selectedRole;
    const matchesSearch = log.doctorName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          log.mrName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTerritory = selectedSubLocalities.length === 0 || selectedSubLocalities.includes(log.subLocality);
    
    // Quick frontend date filter match for dummy data
    const matchesTime = activeTimeFilter === "This Month" ? true : 
                        activeTimeFilter === "This Week" ? ["Today", "Yesterday", "This Week"].includes(log.date) :
                        log.date === "Today";

    return matchesRole && matchesSearch && matchesTerritory && matchesTime;
  });

  const selectedLog = LOG_DATA.find(log => log.id === selectedLogId) || filteredLogs[0] || LOG_DATA[0];

  // Helper functions for the Split-Pane Modal
  const activeTerritoryData = TERRITORIES.find(t => t.microArea === activeMicroArea) || TERRITORIES[0];
  const isAllActiveAreaSelected = activeTerritoryData.subLocalities.every(loc => selectedSubLocalities.includes(loc));

  const toggleSubLocality = (locality: string) => {
    if (selectedSubLocalities.includes(locality)) {
      setSelectedSubLocalities(selectedSubLocalities.filter(l => l !== locality));
    } else {
      setSelectedSubLocalities([...selectedSubLocalities, locality]);
    }
  };

  const toggleActiveAreaAll = () => {
    if (isAllActiveAreaSelected) {
      setSelectedSubLocalities(prev => prev.filter(loc => !activeTerritoryData.subLocalities.includes(loc)));
    } else {
      const toAdd = activeTerritoryData.subLocalities.filter(loc => !selectedSubLocalities.includes(loc));
      setSelectedSubLocalities(prev => [...prev, ...toAdd]);
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-[#FDFBF7]">
      
      {/* NEW STANDARDIZED HEADER */}
      <header className="py-4 bg-white border-b border-slate-200 px-8 flex flex-col md:flex-row md:items-center justify-between shrink-0 sticky top-0 z-10 gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-amber-50 rounded-xl shadow-sm">
            <ClipboardList className="w-6 h-6 text-amber-500" />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-900">Activity Log</h1>
            <p className="text-xs text-slate-500">The Digital Trail / Accountability</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={() => setIsFilterModalOpen(true)}
            className={cn(
              "flex items-center gap-2 px-3.5 py-2 rounded-xl border text-[13px] font-semibold transition shadow-sm",
              selectedSubLocalities.length > 0
                ? "bg-amber-50 border-amber-300 text-amber-900"
                : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
            )}
          >
            <Filter className={cn("w-3.5 h-3.5", selectedSubLocalities.length > 0 ? "text-amber-600" : "text-slate-500")} />
            <span>Filter</span>
            {selectedSubLocalities.length > 0 && (
              <span className="bg-amber-500 text-slate-950 text-[10px] px-1.5 py-0.5 rounded-full font-bold">
                {selectedSubLocalities.length}
              </span>
            )}
          </button>

          <div className="relative">
            <select
              value={selectedRole}
              onChange={(e) => {
                setSelectedRole(e.target.value);
                setSelectedLogId(""); // Reset selection on tab change
              }}
              className="appearance-none bg-slate-900 text-white text-[13px] font-medium pl-3 pr-8 py-2 rounded-xl shadow-sm focus:outline-none cursor-pointer hover:bg-slate-800 transition"
            >
              <option value="Doctor">Doctors</option>
              <option value="Chemist">Chemists</option>
            </select>
            <ChevronDown className="w-4 h-4 text-white absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </header>

      {/* SPLIT LAYOUT CONTAINER */}
      <div className="p-8 w-full">
        <div className="flex flex-col lg:flex-row gap-5 h-[calc(100vh-10rem)]">
          
          {/* LEFT COLUMN: List */}
          <div className="w-full lg:w-[360px] flex flex-col bg-white border border-slate-200 rounded-2xl overflow-hidden shrink-0 shadow-sm">
            
            <div className="p-3.5 border-b border-slate-100">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="Search by MR or Doctor..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-[13px] focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition"
                />
              </div>
            </div>

            <div className="flex items-center justify-between px-3.5 py-2.5 bg-slate-50 border-b border-slate-100">
              <div className="flex gap-1.5">
                {["Today", "This Week", "This Month"].map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setActiveTimeFilter(filter)}
                    className={cn(
                      "px-3 py-1 rounded-full text-[11px] font-semibold transition",
                      activeTimeFilter === filter
                        ? "bg-slate-800 text-white shadow-sm"
                        : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                    )}
                  >
                    {filter}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              {filteredLogs.length === 0 ? (
                <div className="p-6 text-center text-slate-500 text-sm">No records found matching filters.</div>
              ) : (
                filteredLogs.map((log) => {
                  const isSelected = selectedLogId === log.id || (filteredLogs.length > 0 && selectedLogId === "" && filteredLogs[0].id === log.id);

                  return (
                    <div 
                      key={log.id}
                      onClick={() => setSelectedLogId(log.id)}
                      className={cn(
                        "p-4 border-b border-slate-100 cursor-pointer transition",
                        isSelected ? "bg-[#FFFCF5] border-l-4 border-l-amber-500" : "bg-white hover:bg-slate-50 border-l-4 border-l-transparent"
                      )}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-bold text-slate-500 tracking-widest">
                          {log.entityCode}
                        </span>
                        <span className="flex items-center gap-1 text-[11px] text-slate-400 font-medium">
                          <Clock className="w-3 h-3" />
                          {log.date}
                        </span>
                      </div>

                      <h3 className="font-bold text-slate-900 text-sm">{log.doctorName}</h3>
                      <p className="text-[12px] text-slate-500 mt-0.5">
                        Visited by: <span className="font-bold text-slate-900">{log.mrName}</span>
                      </p>
                      <p className="text-[10px] text-slate-400 mt-0.5 font-medium">
                        Area Code: {log.microAreaCode}
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: Detailed View */}
          <div className="flex-1 bg-white border border-slate-200 rounded-2xl overflow-y-auto shadow-sm relative">
            {filteredLogs.length > 0 ? (
              <div className="p-6 max-w-4xl mx-auto">
                
                <div className="flex items-start gap-4 mb-6">
                  <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 mt-1">
                    <Stethoscope className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-xl font-extrabold text-slate-900">{selectedLog.doctorName}</h2>
                    <div className="flex items-center gap-2 mt-1">
                      <p className="text-[10px] font-bold text-slate-400 tracking-widest uppercase">
                        {selectedLog.type}
                      </p>
                      <span className="text-slate-300 text-[10px]">|</span>
                      <p className="text-[10px] font-bold text-amber-600 tracking-widest">
                        {selectedLog.entityCode}
                      </p>
                    </div>
                    
                    <div className="flex flex-wrap items-center gap-2 mt-3">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-200 text-xs font-medium text-slate-600 bg-white">
                        <MapPin className="w-3.5 h-3.5 text-red-500" />
                        {selectedLog.location}
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-200 text-xs font-medium text-slate-600 bg-white">
                        <Clock className="w-3.5 h-3.5 text-blue-500" />
                        {selectedLog.time}
                      </span>
                    </div>
                  </div>
                </div>

                <hr className="border-slate-100 mb-6" />

                <div className="space-y-6">
                  <div>
                    <div className="flex items-center gap-1.5 mb-2.5 text-slate-400">
                      <FileText className="w-3.5 h-3.5" />
                      <h4 className="text-[11px] font-bold uppercase tracking-wider">Samples & Deliverables</h4>
                    </div>
                    <div className="bg-slate-50 border border-slate-100 rounded-lg p-4">
                      <p className="text-sm font-semibold text-slate-800">{selectedLog.samples}</p>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5 mb-2.5 text-slate-400">
                      <h4 className="text-[11px] font-bold uppercase tracking-wider">Discussion Topic</h4>
                    </div>
                    <div className="bg-slate-50 border border-slate-100 rounded-lg p-4">
                      <p className="text-sm text-slate-800">{selectedLog.discussion}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <div className="flex items-center gap-1.5 mb-2.5 text-slate-400">
                        <h4 className="text-[11px] font-bold uppercase tracking-wider">Feedback / Response</h4>
                      </div>
                      <div className="bg-[#F0FDF4] border border-[#DCFCE7] rounded-lg p-4 h-full">
                        <p className="text-sm text-emerald-800 font-medium leading-relaxed">
                          {selectedLog.feedback}
                        </p>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center gap-1.5 mb-2.5 text-slate-400">
                        <h4 className="text-[11px] font-bold uppercase tracking-wider">Competitor Intel</h4>
                      </div>
                      <div className="bg-[#FEF2F2] border border-[#FEE2E2] rounded-lg p-4 h-full">
                        <p className="text-sm text-red-800 font-medium leading-relaxed">
                          {selectedLog.competitor}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5 mb-2.5 text-slate-400">
                      <h4 className="text-[11px] font-bold uppercase tracking-wider">Next Steps & Action Items</h4>
                    </div>
                    <div className="bg-[#FFFBEB] border border-[#FEF3C7] rounded-lg p-4 flex items-start gap-2.5">
                      <CheckCircle2 className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                      <p className="text-sm text-amber-900 font-bold">{selectedLog.nextSteps}</p>
                    </div>
                  </div>

                </div>
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 text-sm">
                Select a log entry to view details.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* DETAILED TWO-PANE FILTER MODAL */}
      {isFilterModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-150">
            
            <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between shrink-0">
              <h3 className="text-base font-bold">Filter Territories</h3>
              <button onClick={() => setIsFilterModalOpen(false)} className="p-1.5 rounded-full hover:bg-white/10 transition">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Split Pane Container */}
            <div className="flex h-[450px]">
              
              {/* Left Pane: Micro Areas */}
              <div className="w-1/3 bg-slate-50 border-r border-slate-200 flex flex-col overflow-y-auto">
                <div className="px-4 py-3 bg-slate-100/80 border-b border-slate-200 sticky top-0 z-10">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Select Micro Area</span>
                </div>
                {TERRITORIES.map((territory) => {
                  const isActive = activeMicroArea === territory.microArea;
                  return (
                    <button
                      key={territory.microArea}
                      onClick={() => setActiveMicroArea(territory.microArea)}
                      className={cn(
                        "w-full px-4 py-4 flex items-center justify-between border-b border-slate-100 transition",
                        isActive 
                          ? "bg-white border-l-4 border-l-amber-500" 
                          : "hover:bg-slate-100 border-l-4 border-l-transparent text-slate-600"
                      )}
                    >
                      <span className={cn("text-sm font-bold text-left", isActive && "text-slate-900")}>
                        {territory.microArea}
                      </span>
                      <ChevronRight className={cn("w-4 h-4 shrink-0 ml-3", isActive ? "text-amber-500" : "text-slate-300")} />
                    </button>
                  );
                })}
              </div>

              {/* Right Pane: Sub Localities (Card List) */}
              <div className="w-2/3 bg-white flex flex-col overflow-hidden">
                <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between bg-white shrink-0">
                  <span className="text-sm font-bold text-slate-800">
                    Sub-localities in <span className="text-amber-600">{activeMicroArea.split("—")[0].trim()}</span>
                  </span>
                  <button 
                    onClick={toggleActiveAreaAll}
                    className="text-[12px] text-amber-600 hover:text-amber-700 font-extrabold underline decoration-amber-600/30 underline-offset-2 transition"
                  >
                    {isAllActiveAreaSelected ? "Deselect All in Area" : "Select All in Area"}
                  </button>
                </div>
                
                <div className="p-4 overflow-y-auto flex-1 flex flex-col gap-2.5 bg-[#FDFBF7]">
                  {activeTerritoryData.subLocalities.map((locality) => {
                    const isSelected = selectedSubLocalities.includes(locality);
                    const [locName, ...descParts] = locality.split(":");
                    const locDesc = descParts.join(":").trim();

                    return (
                      <button
                        key={locality}
                        onClick={() => toggleSubLocality(locality)}
                        className={cn(
                          "w-full text-left px-4 py-3 rounded-xl border transition shadow-sm",
                          isSelected 
                            ? "bg-amber-50 border-amber-400 ring-1 ring-amber-400" 
                            : "bg-white border-slate-200 hover:border-amber-300 hover:bg-slate-50"
                        )}
                      >
                        <div className="flex items-center justify-between gap-4">
                          <div>
                            <span className={cn(
                              "block text-[13px] font-bold", 
                              isSelected ? "text-amber-950" : "text-slate-800"
                            )}>
                              {locName.trim()}
                            </span>
                            {locDesc && (
                              <span className={cn(
                                "block text-[11px] mt-0.5 leading-relaxed", 
                                isSelected ? "text-amber-800/80 font-medium" : "text-slate-500"
                              )}>
                                {locDesc}
                              </span>
                            )}
                          </div>
                          <div className={cn(
                            "w-5 h-5 rounded border flex items-center justify-center shrink-0 transition", 
                            isSelected ? "bg-amber-500 border-amber-500 text-white" : "border-slate-300 bg-white"
                          )}>
                            {isSelected && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex justify-between items-center shrink-0">
              <button 
                onClick={() => setSelectedSubLocalities([])}
                className="text-xs font-bold text-slate-500 hover:text-slate-800 underline transition"
              >
                Clear all filters
              </button>
              <button
                onClick={() => setIsFilterModalOpen(false)}
                className="px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-sm rounded-xl shadow-sm transition"
              >
                See all {LOG_DATA.filter(l => selectedSubLocalities.length === 0 || selectedSubLocalities.includes(l.subLocality)).length} logs
              </button>
            </div>
            
          </div>
        </div>
      )}

    </div>
  );
}