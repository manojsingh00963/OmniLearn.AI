import { useState, useMemo, useCallback } from "react";
// Reverting to lucide-react as react-icons/fa6 caused a resolution error in the build environment.
import { 
    BookOpen, FileText, Bot, Briefcase, ChevronLeft, 
    Send, Loader, Star, RotateCw, Scale, 
    GraduationCap, Mail, Shield, Award, Music, 
    Target, Mic, Gift, Layers, MessageCircle, 
    Zap, Video, CheckCircle, Tag, UserCheck, 
    Heart, Users, Lightbulb, ClipboardCheck, LayoutGrid, 
    RefreshCw, PieChart, Calculator, Book, FlaskConical, 
    CornerUpLeft, Type, Share2, Newspaper, Equal, 
    AlignLeft, ZoomIn, Table, Accessibility, Puzzle, 
    Calendar, RefreshCcw, UserPlus, HelpCircle, Pencil, 
    XCircle, Globe, List, Minimize2, SpellCheck, 
    ListChecks, Box, Eye, Languages, ClipboardList 
} from 'lucide-react'; 

// --- API Configuration and Utilities ---
const apiKey = import.meta.env.VITE_OPENAI_KEY; // MANDATORY: Canvas provides the API key at runtime.
// Updated for OpenAI API
const API_MODEL = "gpt-4o-mini";
const API_URL = "https://api.openai.com/v1/chat/completions";

// Utility for exponential backoff retry logic
const withExponentialBackoff = async (fn, maxRetries = 5, delay = 1000) => {
    for (let i = 0; i < maxRetries; i++) {
        try {
            return await fn();
        } catch (error) {
            if (i === maxRetries - 1) throw error;
            await new Promise(resolve => setTimeout(resolve, delay * Math.pow(2, i)));
        }
    }
};

// --- Tool Definitions (Expanded and Categorized) ---
const ALL_TOOLS = [
    // Chatbots Category
    { key: 'raina-chatbot', title: 'Raina', description: 'Have a question or request? Ask Raina, our trusted AI chatbot for educators.', icon: Bot, category: 'Chatbots', color: 'bg-rose-600', isHot: true },
    { key: 'custom-chatbot', title: 'Custom Chatbot', description: 'Create a custom chatbot based on any criteria you choose!', icon: MessageCircle, category: 'Chatbots', color: 'bg-rose-500' },
    { key: 'chat-with-docs', title: 'Chat with Docs', description: 'Upload a document and have an AI-powered chat with it.', icon: FileText, category: 'Chatbots', color: 'bg-rose-400' },

    // Discovery Category
    { key: 'tool-recommendations', title: 'Tool Recommendations', description: 'Discover the best tools to use based on your specific needs!', icon: Star, category: 'Discovery', color: 'bg-amber-600', isHot: true },
    { key: 'prompt-assistant', title: 'Prompt Assistant', description: 'Write an AI prompt and get feedback on it to improve your prompting skills.', icon: ZoomIn, category: 'Discovery', color: 'bg-amber-500' },
    { key: 'magicschool-for-students-ideas', title: 'MagicSchool for Students Ideas', description: 'Generate ideas on how to use MagicStudent tools with your students.', icon: Lightbulb, category: 'Discovery', color: 'bg-amber-400' },

    // Creative & Fun Category
    { key: 'image-generator', title: 'Image Generator', description: 'Generate and edit images with AI with Adobe Express.', icon: Zap, category: 'Creative & Fun', color: 'bg-pink-600', isHot: true },
    { key: 'song-generator', title: 'Song Generator', description: 'Write a custom song about any topic to the tune of the song of your choice!', icon: Music, category: 'Creative & Fun', color: 'bg-pink-500' },
    { key: 'teacher-jokes', title: 'Teacher Jokes', description: 'Generate jokes for your class based on any topic.', icon: Mic, category: 'Creative & Fun', color: 'bg-pink-400' },
    { key: 'tongue-twisters', title: 'Tongue Twisters', description: 'Create challenging tongue twisters to say out loud.', icon: Mic, category: 'Creative & Fun', color: 'bg-pink-300' },
    { key: 'gift-suggestion', title: 'Gift Suggestion', description: 'Generate suggestions for gifts to give to others.', icon: Gift, category: 'Creative & Fun', color: 'bg-pink-200' },
    { key: 'coachs-sports-practice', title: 'Coach\'s Sports Practice', description: 'Generate a plan for practice for any sport that you’re coaching!', icon: Award, category: 'Creative & Fun', color: 'bg-pink-100' },
    { key: 'quote-of-the-day', title: 'Quote of the Day', description: 'Generate quote of the day suggestions based on any topic.', icon: Star, category: 'Creative & Fun', color: 'bg-pink-700' },
    { key: 'team-builder-ice-breaker', title: 'Team Builder / Ice Breaker', description: 'Create a team builder / ice breaker for virtual or in-person settings.', icon: Users, category: 'Creative & Fun', color: 'bg-pink-800' },


    // Instructional Materials Category
    { key: 'worksheet-generator', title: 'Worksheet Generator', description: 'Generate a worksheet based on any topic or text.', icon: FileText, category: 'Instructional Materials', color: 'bg-emerald-600' },
    { key: 'academic-content', title: 'Academic Content', description: 'Generate custom academic content based on the criteria of your choice.', icon: GraduationCap, category: 'Instructional Materials', color: 'bg-emerald-500' },
    { key: 'youtube-video-questions', title: 'YouTube Video Questions', description: 'Generate guiding questions aligned to a YouTube video.', icon: Video, category: 'Instructional Materials', color: 'bg-emerald-400' },
    { key: 'informational-texts', title: 'Informational Texts', description: 'Generate original informational texts for your class, customized to the topic of your choice.', icon: BookOpen, category: 'Instructional Materials', color: 'bg-emerald-300' },
    { key: 'vocabulary-list-generator', title: 'Vocabulary List Generator', description: 'Generate a list of vocabulary words based on a subject, topic, or text.', icon: List, category: 'Instructional Materials', color: 'bg-emerald-200' },
    { key: 'math-story-word-problems', title: 'Math Story Word Problems', description: 'Write custom math word problems based on what you’re teaching and any story topic.', icon: Calculator, category: 'Instructional Materials', color: 'bg-emerald-100' },
    { key: 'group-work-generator', title: 'Group Work Generator', description: 'Generate group work activity for students based on a topic, standard, or objective.', icon: Users, category: 'Instructional Materials', color: 'bg-emerald-700' },
    { key: 'choice-board-udl', title: 'Choice Board (UDL)', description: 'Create a choice board for a student assignment based on the principles of UDL.', icon: LayoutGrid, category: 'Instructional Materials', color: 'bg-emerald-800' },
    { key: 'vocabulary-based-texts', title: 'Vocabulary Based Texts', description: 'Generate custom texts that include vocabulary words for your class to practice them in context.', icon: FileText, category: 'Instructional Materials', color: 'bg-emerald-900' },
    { key: 'science-labs', title: 'Science Labs', description: 'Generate a custom science lab based on topics and standards of your choice.', icon: FlaskConical, category: 'Instructional Materials', color: 'bg-teal-600' },
    { key: 'sentence-starters', title: 'Sentence Starters', description: 'Provide sentence starters for any topic, assignment, standard, or objective.', icon: CornerUpLeft, category: 'Instructional Materials', color: 'bg-teal-500' },
    { key: 'decodable-texts', title: 'Decodable Texts', description: 'Generate a decodable text based on the Science of Reading to support early literacy.', icon: Type, category: 'Instructional Materials', color: 'bg-teal-400' },
    { key: 'multi-step-assignment', title: 'Multi-Step Assignment', description: 'Generate an assignment based on any topic, including a warmup, academic content, vocabulary, and questions.', icon: Layers, category: 'Instructional Materials', color: 'bg-teal-300' },
    { key: 'multiple-explanations', title: 'Multiple Explanations', description: 'Generate additional explanations of topics that you\'re teaching.', icon: MessageCircle, category: 'Instructional Materials', color: 'bg-teal-200' },

    // Assessments & Feedback Category
    { key: 'writing-feedback', title: 'Writing Feedback', description: 'Generate feedback on student writing based on custom criteria or a rubric.', icon: Pencil, category: 'Assessments & Feedback', color: 'bg-violet-600' },
    { key: 'multiple-choice-quiz', title: 'Multiple Choice Quiz / Assessment', description: 'Generate a multiple choice assessment, quiz, or test based on any topic, standard(s), or criteria.', icon: CheckCircle, category: 'Assessments & Feedback', color: 'bg-violet-500' },
    { key: 'rubric-generator', title: 'Rubric Generator', description: 'Generate a custom rubric for any assignment.', icon: Scale, category: 'Assessments & Feedback', color: 'bg-violet-400' },
    { key: 'text-dependent-questions', title: 'Text Dependent Questions', description: 'Generate text-dependent questions based on any text.', icon: HelpCircle, category: 'Assessments & Feedback', color: 'bg-violet-300' },
    { key: 'jeopardy-review-game', title: 'Jeopardy Review Game', description: 'Generate a Jeopardy! review game to review content with students.', icon: Award, category: 'Assessments & Feedback', color: 'bg-violet-200' },
    { key: 'dok-questions', title: 'DOK Questions', description: 'Generate questions based on topic or standard for each of the 4 Depth of Knowledge (DOK) levels.', icon: Layers, category: 'Assessments & Feedback', color: 'bg-violet-100' },
    { key: 'math-spiral-review', title: 'Math Spiral Review', description: 'Generate a spiral review problem set for any math standard(s) or topic(s).', icon: RefreshCw, category: 'Assessments & Feedback', color: 'bg-fuchsia-600' },
    { key: 'exemplar-non-exemplar', title: 'Exemplar & Non-Exemplar', description: 'Generate exemplar & non-exemplar responses to specific assignments.', icon: Zap, category: 'Assessments & Feedback', color: 'bg-fuchsia-500' },
    { key: 'teacher-observations', title: 'Teacher Observations', description: 'Generate custom feedback for a teacher based on a classroom observation.', icon: Eye, category: 'Assessments & Feedback', color: 'bg-fuchsia-400' },
    { key: 'data-table-analysis', title: 'Data Table Analysis', description: 'Generate a table with data of your choice for your class with associated questions.', icon: Table, category: 'Assessments & Feedback', color: 'bg-fuchsia-300' },
    { key: '3d-science-assessments', title: 'Three Dimensional (3D) Science Assessments', description: 'Write a three dimensional science assessment using NGSS standards.', icon: Box, category: 'Assessments & Feedback', color: 'bg-fuchsia-200' },
    { key: 'survey-creator', title: 'Survey Creator', description: 'Create a survey to collect information or solicit feedback.', icon: PieChart, category: 'Assessments & Feedback', color: 'bg-fuchsia-100' },
    { key: 'ai-resistant-assignments', title: 'AI Resistant Assignments', description: 'Improve assignments to make them more difficult for AI chatbots to complete.', icon: Shield, category: 'Assessments & Feedback', color: 'bg-fuchsia-700' },
    { key: 'sat-math-practice', title: 'SAT Math Practice', description: 'Generate a practice SAT Math exam to help students prepare.', icon: Calculator, category: 'Assessments & Feedback', color: 'bg-fuchsia-800' },
    { key: 'sat-ela-practice-test', title: 'SAT ELA Practice Test', description: 'Generate a practice SAT ELA test that has passages and associated questions.', icon: Book, category: 'Assessments & Feedback', color: 'bg-fuchsia-900' },
    { key: 'sat-ela-custom-practice', title: 'SAT ELA Custom Practice', description: 'Generate a practice SAT ELA test that has passages and associated questions.', icon: Book, category: 'Assessments & Feedback', color: 'bg-fuchsia-900' },
    { key: 'text-analysis-assignment', title: 'Text Analysis Assignment', description: 'Generate a text assignment that includes a writing prompt and text dependent questions.', icon: AlignLeft, category: 'Assessments & Feedback', color: 'bg-fuchsia-100' },

    // Lesson Planning Category
    { key: 'lesson-plan', title: 'Lesson Plan', description: 'Generate a lesson plan based on a standard, topic, or objective.', icon: BookOpen, category: 'Lesson Planning', color: 'bg-blue-600' },
    { key: 'unit-plan-generator', title: 'Unit Plan Generator', description: 'Generate a unit plan based on any topic and academic standards.', icon: ClipboardList, category: 'Lesson Planning', color: 'bg-blue-500' },
    { key: '5e-model-lesson-plan', title: '5E Model Lesson Plan', description: 'Generate a 5E model lesson plan - Engage, Explore, Explain, Elaborate, Evaluate.', icon: Book, category: 'Lesson Planning', color: 'bg-blue-400' },
    { key: 'standards-unpacker', title: 'Standards Unpacker', description: 'Unpack any standard into component parts to understand what students need to learn.', icon: Tag, category: 'Lesson Planning', color: 'bg-blue-300' },
    { key: 'project-based-learning-pbl', title: 'Project Based Learning (PBL)', description: 'Generate a lesson plan based on the principles of Project Based Learning (PBL).', icon: Briefcase, category: 'Lesson Planning', color: 'bg-blue-200' },
    { key: 'sel-lesson-plan', title: 'SEL Lesson Plan', description: 'Generate a custom social emotional learning (SEL) lesson plan for students.', icon: Heart, category: 'Lesson Planning', color: 'bg-blue-100' },
    { key: 'real-world-connections', title: 'Real World Connections', description: 'Generate real world examples to increase student investment.', icon: Globe, category: 'Lesson Planning', color: 'bg-cyan-600' },
    { key: 'common-misconceptions', title: 'Common Misconceptions', description: 'Generate common misconceptions on any topic and how to address them in your lesson.', icon: XCircle, category: 'Lesson Planning', color: 'bg-cyan-500' },
    { key: 'conceptual-understanding', title: 'Conceptual Understanding', description: 'Generate ideas about how to help your students build conceptual understanding.', icon: Puzzle, category: 'Lesson Planning', color: 'bg-cyan-400' },
    { key: 'syllabus-generator', title: 'Syllabus Generator', description: 'Generate a custom syllabus for your class.', icon: FileText, category: 'Lesson Planning', color: 'bg-cyan-300' },
    { key: 'lesson-hook', title: 'Lesson Hook', description: 'Get suggestions for a "hook" to engage students in your lesson based on the topic or standard.', icon: Lightbulb, category: 'Lesson Planning', color: 'bg-cyan-200' },
    { key: 'make-it-relevant', title: 'Make it Relevant!', description: 'Generate ideas that make a topic relevant to your class based on their interests and background.', icon: Target, category: 'Lesson Planning', color: 'bg-cyan-100' },


    // Text Editing & Summarizing Category
    { key: 'text-rewriter', title: 'Text Rewriter', description: 'Take any text and rewrite it with custom criteria.', icon: RotateCw, category: 'Text Editing & Summarizing', color: 'bg-indigo-600' },
    { key: 'text-translator', title: 'Text Translator', description: 'Translate any text or uploaded document into any language.', icon: Languages, category: 'Text Editing & Summarizing', color: 'bg-indigo-500' },
    { key: 'text-proofreader', title: 'Text Proofreader', description: 'Proofread any text - correcting grammar, spelling, punctuation and adding clarity.', icon: SpellCheck, category: 'Text Editing & Summarizing', color: 'bg-indigo-400' },
    { key: 'text-leveler', title: 'Text Leveler', description: 'Level any text to adapt it to fit a student\'s reading level / skills.', icon: Equal, category: 'Text Editing & Summarizing', color: 'bg-indigo-300' },
    { key: 'text-summarizer', title: 'Text Summarizer', description: 'Summarize any text in whatever length you choose.', icon: Minimize2, category: 'Text Editing & Summarizing', color: 'bg-indigo-200' },
    { key: 'youtube-video-summarizer', title: 'YouTube Video Summarizer', description: 'Summarize a YouTube video in whatever length you choose.', icon: Video, category: 'Text Editing & Summarizing', color: 'bg-indigo-100' },
    { key: 'clear-directions', title: 'Clear Directions', description: 'Make your directions clearer, more concise, and sequential.', icon: Pencil, category: 'Text Editing & Summarizing', color: 'bg-gray-600' },
    { key: 'text-scaffolder', title: 'Text Scaffolder', description: 'Scaffold text for readers who are behind grade level or need extra support.', icon: ListChecks, category: 'Text Editing & Summarizing', color: 'bg-gray-500' },


    // Communication Category
    { key: 'professional-email', title: 'Professional Email', description: 'Generate a professional email communication.', icon: Briefcase, category: 'Communication', color: 'bg-yellow-600' },
    { key: 'report-card-comments', title: 'Report Card Comments', description: 'Generate report card comments with a student\'s strengths and areas for growth.', icon: ClipboardCheck, category: 'Communication', color: 'bg-yellow-500' },
    { key: 'email-family', title: 'Email Family', description: 'Generate an email communication to a family.', icon: Mail, category: 'Communication', color: 'bg-yellow-400' },
    { key: 'email-responder', title: 'Email Responder', description: 'Generate a custom professional email in response to an email that you received.', icon: Mail, category: 'Communication', color: 'bg-yellow-300' },
    { key: 'letter-of-recommendation', title: 'Letter of Recommendation', description: 'Generate a customized letter of recommendation to an institution for a student.', icon: UserPlus, category: 'Communication', color: 'bg-yellow-200' },
    { key: 'social-media-post', title: 'Social Media Post', description: 'Generate a strong social media post to share on popular platforms.', icon: Share2, category: 'Communication', color: 'bg-yellow-100' },
    { key: 'class-newsletter', title: 'Class Newsletter', description: 'Generate a custom newsletter to send to families.', icon: Newspaper, category: 'Communication', color: 'bg-orange-600' },
    { key: 'difficult-conversations', title: 'Difficult Conversations', description: 'Communicate your intended message by scripting out an upcoming conversation.', icon: MessageCircle, category: 'Communication', color: 'bg-orange-500' },
    { key: 'thank-you-note', title: 'Thank You Note', description: 'Generate a customized thank you note to show your appreciation!', icon: Star, category: 'Communication', color: 'bg-orange-400' },
    { key: 'pd-planner', title: 'PD Planner', description: 'Generate a professional development plan for staff on any topic or uploaded content.', icon: Calendar, category: 'Communication', color: 'bg-orange-300' },


    // Student Support Category
    { key: 'iep-generator', title: 'IEP Generator', description: 'Generate a draft of an individualized education program (IEP) customized to a students\' needs.', icon: Shield, category: 'Student Support', color: 'bg-sky-600' },
    { key: 'social-stories', title: 'Social Stories', description: 'Generate a social story about a particular event to help a student understand what to expect in that situation.', icon: Heart, category: 'Student Support', color: 'bg-sky-500' },
    { key: 'support-goals-creator', title: 'Support Goals Creator', description: 'Create a SMART goals tracker for students aligned to their needs. (Tier 2/3, MTSS, IEPs, etc.)', icon: Target, category: 'Student Support', color: 'bg-sky-400' },
    { key: 'behavior-intervention-suggestions', title: 'Behavior Intervention Suggestions', description: 'Generate suggestions for intervention based on the behaviors of a student that needs support.', icon: Zap, category: 'Student Support', color: 'bg-sky-300' },
    { key: 'assignment-scaffolder', title: 'Assignment Scaffolder', description: 'Break assignments down into manageable steps for students.', icon: ListChecks, category: 'Student Support', color: 'bg-sky-200' },
    { key: 'accommodation-suggestions', title: 'Accommodation Suggestions', description: 'Generate a list of accommodations for a student who needs support.', icon: Accessibility, category: 'Student Support', color: 'bg-sky-100' },
    { key: 'bip-generator', title: 'BIP Generator', description: 'Generate a draft of a Behavior Intervention Plan (BIP) to support a student.', icon: Shield, category: 'Student Support', color: 'bg-cyan-600' },
    { key: 'restorative-reflection', title: 'Restorative Reflection', description: 'Generate a student reflection assignment based on restorative practices.', icon: RefreshCcw, category: 'Student Support', color: 'bg-cyan-500' },
    { key: '504-plan-generator', title: '504 Plan Generator', description: 'Generate draft of a 504 plan to support a student.', icon: Shield, category: 'Student Support', color: 'bg-cyan-400' },
    { key: 'advanced-learning-plan', title: 'Advanced Learning Plan (ALP)', description: 'Generate draft of an Advanced Learning Plan (ALP) for a student.', icon: UserCheck, category: 'Student Support', color: 'bg-cyan-300' },

];

// --- Sub-Components ---

/**
 * Animated and responsive card for tool selection.
 */
const ToolCard = ({ tool, onSelect }) => {
    // Check if the icon exists and default to Star if not found
    const Icon = tool.icon || Star; 
    return (
        <div
            className="group p-6 bg-white border border-gray-100 rounded-2xl shadow-md hover:shadow-xl hover:border-violet-400 transition-all duration-300 ease-in-out cursor-pointer transform hover:-translate-y-0.5 active:scale-[0.98] relative"
            onClick={() => onSelect(tool.key)}
        >
            {/* Hot tag placeholder */}
            {tool.isHot && (
                <span className="absolute top-2 right-2 text-xs font-bold text-red-600 bg-red-100 px-2 py-0.5 rounded-full">
                    Hot
                </span>
            )}
            {/* Star icon for 'Add to favorites' placeholder */}
            <Star size={16} className="absolute top-2 left-2 text-gray-300 transition-colors duration-200 group-hover:text-amber-400 cursor-pointer" />
            
            <div className={`w-12 h-12 ${tool.color} text-white rounded-full flex items-center justify-center mb-4 transition-all duration-300 group-hover:scale-105`}>
                <Icon size={24} /> 
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2 transition-colors duration-300 group-hover:text-violet-700">
                {tool.title}
            </h3>
            <p className="text-xs text-gray-500 min-h-[40px]">
                {tool.description}
            </p>
        </div>
    );
};

/**
 * The main dashboard view showing all available tools with categories and filtering.
 */
const ToolDashboard = ({ onSelectTool }) => {
    const [selectedCategory, setSelectedCategory] = useState('All Tools');
    
    // Dynamically generate sorted category list
    const categories = useMemo(() => {
        const uniqueCategories = new Set(ALL_TOOLS.map(t => t.category));
        return ['All Tools', ...Array.from(uniqueCategories)].sort();
    }, []);

    // Filter tools based on selected category
    const filteredTools = useMemo(() => {
        if (selectedCategory === 'All Tools') {
            return ALL_TOOLS;
        }
        return ALL_TOOLS.filter(tool => tool.category === selectedCategory);
    }, [selectedCategory]);

    // Group tools by category for structured display when 'All Tools' is selected
    const toolsByCategory = useMemo(() => {
        const groups = {};
        // Only group if we are viewing 'All Tools'
        if (selectedCategory === 'All Tools') {
            ALL_TOOLS.forEach(tool => {
                const category = tool.category;
                if (!groups[category]) {
                    groups[category] = [];
                }
                groups[category].push(tool);
            });
        }
        return groups;
    }, [selectedCategory]);
    
    // Render the category tabs UI
    const renderCategoryTabs = () => (
        <div className="flex flex-wrap gap-2 text-sm font-medium border-b border-gray-200 pb-2 mb-8">
            {categories.map(category => (
                <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-4 py-2 rounded-lg transition-all duration-200 whitespace-nowrap text-base
                        ${selectedCategory === category 
                            ? 'bg-violet-600 text-white shadow-md font-semibold' 
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }
                        active:scale-95
                        `}
                >
                    {category}
                </button>
            ))}
        </div>
    );

    return (
        <div className="p-4 sm:p-8 md:p-12">
            <header className="text-center mb-12">
                <div className="text-6xl text-violet-600 mb-2">✨</div>
                <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 mb-3 tracking-tight">
                    Hello, Let's Find Your Favourite Tools.
                </h1>
                <div className="mt-8 relative max-w-2xl mx-auto">
                    <input
                        type="text"
                        placeholder="Search all tools..."
                        className="w-full py-3 pl-12 pr-4 border-2 border-gray-200 rounded-2xl shadow-lg focus:ring-violet-500 focus:border-violet-500 transition duration-150 text-lg"
                    />
                    <Bot className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                </div>
            </header>

            {/* Category Filter Section */}
            <div className="mb-10 max-w-6xl mx-auto">
                <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-4 mb-4">
                    <span className="text-base font-semibold text-gray-700 whitespace-nowrap">Filter by</span>
                    <div className="overflow-x-auto w-full">
                        {renderCategoryTabs()}
                    </div>
                </div>
            </div>

            {/* Tool Grid Section */}
            <div className="max-w-6xl mx-auto">
                {selectedCategory === 'All Tools' ? (
                    // Display all tools grouped by category
                    Object.keys(toolsByCategory).sort().map((category) => (
                        <div key={category} className="mb-10">
                            <h2 className="text-2xl font-bold text-gray-800 mb-4 pb-2 border-b border-gray-200">
                                {category}
                            </h2>
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
                                {toolsByCategory[category].map(tool => (
                                    <ToolCard key={tool.key} tool={tool} onSelect={onSelectTool} />
                                ))}
                            </div>
                        </div>
                    ))
                ) : (
                    // Display only the selected category
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
                        {filteredTools.map(tool => (
                            <ToolCard key={tool.key} tool={tool} onSelect={onSelectTool} />
                        ))}
                    </div>
                )}
            </div>
            

            {/* <footer className="mt-16 text-center text-gray-400 text-sm">
                <p>&copy; {new Date().getFullYear()} AI Tool Hub. All Rights Reserved.</p>
            </footer> */}
        </div>
    );
};

/**
 * The individual tool page with input/output functionality.
 * (This component remains largely the same as its logic is generic for any tool)
 */
const ToolPage = ({ tool, onBack }) => {
    const [input, setInput] = useState("");
    const [output, setOutput] = useState("");
    const [loading, setLoading] = useState(false);
    
    // Custom state for a temporary, visually attractive prompt/instruction for the tool.
    const [customPrompt, setCustomPrompt] = useState("");

    const title = tool.title.replace(/-/g, " ");

    useMemo(() => {
        // Set an introductory instruction based on the tool
        if (tool.key.includes('summarizer') || tool.key.includes('leveler') || tool.key.includes('rewriter')) {
            setCustomPrompt("Enter criteria (e.g., length, style, reading level).");
        } else if (tool.key.includes('comment') || tool.key.includes('feedback')) {
            setCustomPrompt("Describe the context or student's performance.");
        } else {
            setCustomPrompt("Provide any specific criteria or context needed for this tool.");
        }
        // Clear old output when switching tools
        setOutput("");
        setInput("");
    }, [tool.key]);


    const handleSend = useCallback(async () => {
        if (!input) return;
        setLoading(true);
        setOutput("");
        
        // Combine custom prompt with main input for a complete request
        const userPrompt = `Fulfill the following request for a ${tool.title}. Context/Criteria: "${customPrompt}". Main content: ${input}`;

        const systemInstruction = `You are an AI specialized in ${tool.title}. Provide a helpful and professionally formatted response.`;


        const executeFetch = async () => {
            // OpenAI Payload Structure
            const payload = {
                model: API_MODEL,
                messages: [
                    { role: "system", content: systemInstruction },
                    { role: "user", content: userPrompt }
                ],
                max_tokens: 500,
            };

            const response = await fetch(API_URL, {
                method: 'POST',
                // IMPORTANT: Use Authorization header for OpenAI API
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${apiKey}`,
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                // Throw an error to trigger retry logic
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            // OpenAI Response Path
            const message = data.choices?.[0]?.message?.content || "Error: AI response was empty.";
            setOutput(message);
        };

        try {
            await withExponentialBackoff(executeFetch);
        } catch (err) {
            console.error("Failed to generate content after retries:", err);
            setOutput("Error: Unable to fetch response after multiple retries. Please try again later.");
        } finally {
            setLoading(false);
        }
    }, [input, customPrompt, tool.key, tool.title]);


    return (
        <div className="min-h-screen bg-gray-50 flex flex-col p-4 sm:p-8">
            {/* Header with Back Button */}
            <header className="flex items-center mb-8">
                <button
                    onClick={onBack}
                    className="p-2 mr-4 text-violet-600 hover:text-violet-800 transition transform hover:-translate-x-1"
                    aria-label="Go back to dashboard"
                >
                    <ChevronLeft size={24} />
                </button>
                <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
                    {title}
                </h1>
            </header>

            {/* Tool Instruction Card (Matches image_fc6709.png style) */}
            <div className="bg-white p-6 sm:p-8 rounded-xl shadow-lg border border-gray-200 mb-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold text-gray-800 mb-2 sm:mb-0">{tool.title}</h2>
                    <p className="text-sm text-gray-500">{tool.description}</p>
                </div>
                
                {/* Custom Prompt Input */}
                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        {customPrompt} <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="text"
                        value={customPrompt}
                        onChange={(e) => setCustomPrompt(e.target.value)}
                        placeholder="e.g., 5 bullet points or 1 paragraph"
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-violet-500 focus:border-violet-500 transition"
                    />
                </div>

                {/* Main Text Input (Original Text: *) */}
                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Original Text/Content: <span className="text-red-500">*</span>
                    </label>
                    <textarea
                        className="w-full border border-gray-300 p-4 rounded-lg focus:ring-violet-500 focus:border-violet-500 transition"
                        rows={8}
                        placeholder="Paste the original text or content details here..."
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        disabled={loading}
                    />
                </div>

                {/* Generate Button */}
                <div className="flex justify-end">
                    <button
                        className="flex items-center justify-center w-full sm:w-auto px-8 py-3 bg-blue-900 text-white font-bold rounded-full shadow-lg hover:bg-blue-800 transition duration-300 transform hover:scale-[1.01] active:scale-95 disabled:bg-blue-900 disabled:cursor-not-allowed"
                        onClick={handleSend}
                        disabled={loading || !input}
                    >
                        {loading ? (
                            <>
                                <Loader className="animate-spin mr-2" size={20} />
                                Generating...
                            </>
                        ) : (
                            <>
                                <Send className="mr-2" size={20} />
                                Generate
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* Output Display */}
            {output && (
                <div className="flex-1 bg-white p-6 sm:p-8 rounded-xl shadow-lg border border-gray-200 mt-6 animate-fadeIn">
                    <h2 className="text-xl font-semibold text-gray-800 mb-4 border-b pb-2">AI Output</h2>
                    <div className="prose max-w-none text-gray-700 whitespace-pre-wrap">
                        {output}
                    </div>
                </div>
            )}
        </div>
    );
};

// --- Main Application Component ---

const ToolPageAi = () => {
    // State to simulate navigation: null means dashboard, otherwise holds the tool key
    const [activeToolKey, setActiveToolKey] = useState(null);

    const activeTool = useMemo(() => {
        return ALL_TOOLS.find(t => t.key === activeToolKey);
    }, [activeToolKey]);

    // Function to handle tool selection (simulates navigation)
    const handleSelectTool = useCallback((key) => {
        setActiveToolKey(key);
        window.scrollTo(0, 0); // Scroll to top on page switch
    }, []);

    // Function to go back to the dashboard
    const handleBack = useCallback(() => {
        setActiveToolKey(null);
        window.scrollTo(0, 0); // Scroll to top on page switch
    }, []);

    return (
        <div className="min-h-screen bg-gray-50 font-sans">
            <script src="https://cdn.tailwindcss.com"></script>
            <style>
                {/* Custom Tailwind configuration and animations */}
                {`
                    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@100..900&display=swap');
                    .font-sans { font-family: 'Inter', sans-serif; }
                    .animate-fadeIn {
                        animation: fadeIn 0.5s ease-out;
                    }
                    @keyframes fadeIn {
                        from { opacity: 0; transform: translateY(10px); }
                        to { opacity: 1; transform: translateY(0); }
                    }
                    .prose {
                        line-height: 1.75;
                    }
                    /* Ensure full responsiveness by limiting main container width on large screens */
                    .max-w-7xl {
                        max-width: 1280px;
                        margin-left: auto;
                        margin-right: auto;
                    }
                `}
            </style>
            
            <div className="max-w-7xl mx-auto">
                {activeTool ? (
                    <ToolPage tool={activeTool} onBack={handleBack} />
                ) : (
                    <ToolDashboard onSelectTool={handleSelectTool} />
                )}
            </div>
        </div>
    );
};

export default ToolPageAi;
