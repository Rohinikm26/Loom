const LOOM_DATA = {
    pages: {
        home: {
            title: "Welcome to Loom",
            subtitle: "Demystifying Indian Elections for every citizen.",
            hero: "Empowering Democracy Through Knowledge",
            cards: [
                { title: "Contextual", icon: "📖", desc: "The story of our democracy." },
                { title: "Videos", icon: "🎥", desc: "Visual guides to the process." },
                { title: "Puzzles", icon: "🧩", desc: "Test your election knowledge." },
                { title: "Mindmaps", icon: "🌳", desc: "The structure of the ECI." }
            ]
        },
        context: {
            title: "The Journey of a Vote",
            sections: [
                {
                    title: "Registration",
                    content: "The first step is getting on the electoral roll. Any citizen above 18 can register via Form 6."
                },
                {
                    title: "Nomination",
                    content: "Candidates file their papers, which are then scrutinized by the Returning Officer."
                },
                {
                    title: "Campaigning",
                    content: "A 48-hour silence period begins before the polling starts to ensure peaceful voting."
                },
                {
                    title: "Polling Day",
                    content: "Citizens head to polling stations to cast their vote using Electronic Voting Machines (EVMs)."
                }
            ]
        },
        video: {
            title: "Educational Videos",
            playlist: [
                { id: "r5Ps1TZXAN8", title: "India's Massive Election (Overview)" },
                { id: "r5Ps1TZXAN8?start=180", title: "The Logistics of Voting" },
                { id: "r5Ps1TZXAN8?start=360", title: "Election Security & EVMs" }
            ]
        },
        puzzle: {
            title: "Election Sequence Puzzle",
            steps: [
                "Voter Registration",
                "Notification of Election",
                "Filing Nominations",
                "Scrutiny",
                "Campaigning",
                "Polling",
                "Counting",
                "Declaration of Result"
            ]
        },
        mindmap: {
            title: "ECI Hierarchy",
            nodes: [
                { id: "eci", label: "Election Commission of India", children: ["ceo", "deo"] },
                { id: "ceo", label: "Chief Electoral Officer (State)", children: ["deo"] },
                { id: "deo", label: "District Election Officer", children: ["ro", "ero"] },
                { id: "ro", label: "Returning Officer (Constituency)" },
                { id: "ero", label: "Electoral Registration Officer" }
            ]
        }
    }
};
