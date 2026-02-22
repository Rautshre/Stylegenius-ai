
import React, { useState } from 'react';
import { 
  Camera, 
  Sparkles, 
  ShoppingBag, 
  Info, 
  CheckCircle2, 
  ChevronRight,
  User,
  Layout as LayoutIcon,
  RefreshCcw,
  Shirt
} from 'lucide-react';
import { analyzeStyle, generatePreview } from './services/geminiService';
import { AppState, EventType, RecommendationResult, OutfitSuggestion } from './types';

const EVENT_TYPES: EventType[] = [
  'Casual', 'Wedding', 'Business Professional', 'Date Night', 'Cocktail Party', 'Gym', 'Beach'
];

export default function App() {
  const [state, setState] = useState<AppState>({
    image: null,
    eventType: 'Casual',
    loading: false,
    error: null,
    analysis: null,
    previewImage: null,
    isGeneratingPreview: false
  });

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setState(prev => ({ ...prev, image: reader.result as string, analysis: null, previewImage: null }));
      };
      reader.readAsDataURL(file);
    }
  };

  const startAnalysis = async () => {
    if (!state.image) return;
    
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const result = await analyzeStyle(state.image, state.eventType);
      setState(prev => ({ ...prev, analysis: result, loading: false }));
    } catch (err: any) {
      console.error(err);
      setState(prev => ({ ...prev, loading: false, error: "Style analysis failed. Please try a clearer photo." }));
    }
  };

  const handleGeneratePreview = async (outfit: OutfitSuggestion) => {
    if (!state.image) return;
    
    setState(prev => ({ ...prev, isGeneratingPreview: true }));
    try {
      const outfitDesc = `${outfit.title}: ${outfit.components.top}, ${outfit.components.bottom}, ${outfit.components.footwear}`;
      const preview = await generatePreview(state.image, outfitDesc);
      setState(prev => ({ ...prev, previewImage: preview, isGeneratingPreview: false }));
      
      // Scroll to preview
      document.getElementById('preview-section')?.scrollIntoView({ behavior: 'smooth' });
    } catch (err) {
      console.error(err);
      setState(prev => ({ ...prev, isGeneratingPreview: false, error: "Could not generate outfit preview." }));
    }
  };

  const reset = () => {
    setState({
      image: null,
      eventType: 'Casual',
      loading: false,
      error: null,
      analysis: null,
      previewImage: null,
      isGeneratingPreview: false
    });
  };

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-neutral-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg text-white">
              <Sparkles size={20} />
            </div>
            <span className="font-bold text-xl tracking-tight">StyleGenius AI</span>
          </div>
          {state.analysis && (
            <button 
              onClick={reset}
              className="text-sm font-medium text-neutral-500 hover:text-neutral-900 flex items-center gap-1 transition-colors"
            >
              <RefreshCcw size={16} /> Start Over
            </button>
          )}
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-12">
        {!state.analysis ? (
          <div className="max-w-2xl mx-auto space-y-12 animate-in fade-in duration-700">
            <div className="text-center space-y-4">
              <h1 className="text-5xl font-extrabold tracking-tight text-neutral-900">
                Your Personal AI <br />
                <span className="text-indigo-600">Style Consultant.</span>
              </h1>
              <p className="text-lg text-neutral-600 max-w-lg mx-auto">
                Upload a photo, choose an event, and let Gemini AI analyze your body type to find the perfect look.
              </p>
            </div>

            <div className="bg-white rounded-3xl shadow-xl shadow-neutral-200/50 p-8 border border-neutral-100 space-y-8">
              {/* Image Upload Area */}
              <div className="space-y-4">
                <label className="block text-sm font-semibold text-neutral-700">1. Upload your full-body photo</label>
                <div className={`relative border-2 border-dashed rounded-2xl transition-all duration-300 ${state.image ? 'border-indigo-500 bg-indigo-50/30' : 'border-neutral-200 hover:border-indigo-400'}`}>
                  {state.image ? (
                    <div className="relative aspect-[3/4] max-h-[400px] w-full overflow-hidden rounded-xl">
                      <img src={state.image} alt="Upload" className="w-full h-full object-cover" />
                      <button 
                        onClick={() => setState(prev => ({ ...prev, image: null }))}
                        className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm text-neutral-900 p-2 rounded-full shadow-lg hover:bg-white transition-all"
                      >
                        <RefreshCcw size={18} />
                      </button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center py-16 cursor-pointer group">
                      <div className="p-4 bg-indigo-50 rounded-full text-indigo-600 group-hover:scale-110 transition-transform duration-300">
                        <Camera size={32} />
                      </div>
                      <div className="mt-4 text-center">
                        <p className="text-base font-medium text-neutral-900">Click to upload or drag and drop</p>
                        <p className="text-sm text-neutral-500">PNG, JPG or JPEG (MAX. 800x400px)</p>
                      </div>
                      <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                    </label>
                  )}
                </div>
              </div>

              {/* Event Type Select */}
              <div className="space-y-4">
                <label className="block text-sm font-semibold text-neutral-700">2. Where are you going?</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {EVENT_TYPES.map((type) => (
                    <button
                      key={type}
                      onClick={() => setState(prev => ({ ...prev, eventType: type }))}
                      className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 border ${
                        state.eventType === type 
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-200' 
                          : 'bg-white text-neutral-600 border-neutral-200 hover:border-indigo-300 hover:bg-neutral-50'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              {/* Action Button */}
              <button
                disabled={!state.image || state.loading}
                onClick={startAnalysis}
                className="w-full py-4 px-6 bg-neutral-900 text-white rounded-2xl font-bold text-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 group"
              >
                {state.loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Analyzing your style...
                  </>
                ) : (
                  <>
                    Find My Perfect Outfit
                    <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>

              {state.error && (
                <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm font-medium border border-red-100">
                  {state.error}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-12 animate-in slide-in-from-bottom-8 duration-700">
            {/* Analysis Header */}
            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-1 space-y-6">
                <div className="bg-white rounded-3xl p-6 border border-neutral-100 shadow-sm space-y-6">
                  <div className="aspect-[3/4] rounded-2xl overflow-hidden">
                    <img src={state.image!} alt="Your photo" className="w-full h-full object-cover" />
                  </div>
                  <div className="space-y-4">
                    <h3 className="font-bold text-lg flex items-center gap-2">
                      <User size={20} className="text-indigo-600" />
                      Visual Profile
                    </h3>
                    <div className="grid grid-cols-1 gap-3">
                      <ProfileTag label="Body Type" value={state.analysis.attributes.bodyType} icon={<LayoutIcon size={14}/>} />
                      <ProfileTag label="Skin Tone" value={state.analysis.attributes.skinTone} icon={<Sparkles size={14}/>} />
                      <ProfileTag label="Height" value={state.analysis.attributes.estimatedHeight} icon={<Info size={14}/>} />
                      <ProfileTag label="Persona" value={state.analysis.attributes.stylePersona} icon={<User size={14}/>} />
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-2 space-y-8">
                <div className="space-y-2">
                  <h2 className="text-3xl font-bold">Recommended for <span className="text-indigo-600">{state.eventType}</span></h2>
                  <p className="text-neutral-500">Based on your unique features, these curated looks will make you stand out.</p>
                </div>

                <div className="grid md:grid-cols-1 gap-6">
                  {state.analysis.suggestions.map((outfit) => (
                    <OutfitCard 
                      key={outfit.id} 
                      outfit={outfit} 
                      onVisualize={() => handleGeneratePreview(outfit)}
                      isGenerating={state.isGeneratingPreview}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* AI Preview Section */}
            {(state.previewImage || state.isGeneratingPreview) && (
              <section id="preview-section" className="pt-12 border-t border-neutral-200">
                <div className="bg-neutral-900 rounded-[40px] p-8 md:p-16 text-white overflow-hidden relative">
                  <div className="relative z-10 grid md:grid-cols-2 gap-12 items-center">
                    <div className="space-y-6">
                      <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-500/20 text-indigo-300 rounded-full text-sm font-semibold border border-indigo-500/30">
                        <Sparkles size={16} />
                        AI Preview Generated
                      </div>
                      <h2 className="text-4xl font-bold leading-tight">See how you'll look in your new style.</h2>
                      <p className="text-neutral-400 text-lg leading-relaxed">
                        Our advanced Gemini model reimagined your uploaded photo with the suggested outfit, maintaining your unique features while upgrading your wardrobe.
                      </p>
                      <div className="space-y-4">
                        <div className="flex items-center gap-3 text-neutral-300">
                          <CheckCircle2 size={20} className="text-indigo-400" />
                          <span>Consistent facial features & structure</span>
                        </div>
                        <div className="flex items-center gap-3 text-neutral-300">
                          <CheckCircle2 size={20} className="text-indigo-400" />
                          <span>Realistic lighting and textures</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="relative">
                      {state.isGeneratingPreview ? (
                        <div className="aspect-[3/4] bg-neutral-800 rounded-3xl flex flex-col items-center justify-center space-y-4 border border-neutral-700 animate-pulse">
                          <div className="w-12 h-12 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
                          <p className="text-neutral-400 font-medium">Reimagining your look...</p>
                        </div>
                      ) : (
                        <div className="aspect-[3/4] rounded-3xl overflow-hidden shadow-2xl shadow-indigo-500/10 ring-1 ring-white/10 group">
                          <img src={state.previewImage!} alt="Outfit Preview" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                        </div>
                      )}
                      
                      {/* Decorative elements */}
                      <div className="absolute -top-6 -right-6 w-24 h-24 bg-indigo-600/30 rounded-full blur-3xl" />
                      <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-purple-600/20 rounded-full blur-3xl" />
                    </div>
                  </div>
                </div>
              </section>
            )}
          </div>
        )}
      </main>

      <footer className="mt-24 border-t border-neutral-200 py-12 bg-white">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="bg-neutral-900 p-1.5 rounded-lg text-white">
              <Sparkles size={16} />
            </div>
            <span className="font-bold text-lg tracking-tight">StyleGenius AI</span>
          </div>
          <p className="text-neutral-500 text-sm">© Shreyas Raut build with help of gemini Ai. A concept by World-Class Engineering.</p>
          <div className="flex gap-6 text-sm text-neutral-400">
            <a href="#" className="hover:text-neutral-900 transition-colors">Privacy</a>
            <a href="#" className="hover:text-neutral-900 transition-colors">Terms</a>
            <a href="#" className="hover:text-neutral-900 transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

// Helper Components
interface ProfileTagProps {
  label: string;
  value: string;
  icon: React.ReactNode;
}

const ProfileTag: React.FC<ProfileTagProps> = ({ label, value, icon }) => (
  <div className="flex items-center justify-between p-3 bg-neutral-50 rounded-xl border border-neutral-100">
    <div className="flex items-center gap-2 text-neutral-500 font-medium text-xs uppercase tracking-wider">
      {icon}
      {label}
    </div>
    <div className="font-semibold text-neutral-900 text-sm">{value}</div>
  </div>
);

interface OutfitCardProps {
  outfit: OutfitSuggestion;
  onVisualize: () => void | Promise<void>;
  isGenerating: boolean;
}

const OutfitCard: React.FC<OutfitCardProps> = ({ outfit, onVisualize, isGenerating }) => (
  <div className="bg-white rounded-3xl p-8 border border-neutral-100 shadow-sm hover:shadow-xl hover:shadow-neutral-200/40 transition-all duration-300 group">
    <div className="flex flex-col lg:flex-row gap-8">
      <div className="flex-1 space-y-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-indigo-600 font-bold text-xs uppercase tracking-widest">
            <Shirt size={14} />
            AI Selection
          </div>
          <h3 className="text-2xl font-bold text-neutral-900">{outfit.title}</h3>
          <p className="text-neutral-600 leading-relaxed">{outfit.description}</p>
        </div>

        <div className="grid grid-cols-2 gap-6 p-6 bg-neutral-50 rounded-2xl border border-neutral-100">
          <div className="space-y-4">
            <div>
              <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1">Top</p>
              <p className="font-semibold text-neutral-800 text-sm">{outfit.components.top}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1">Bottom</p>
              <p className="font-semibold text-neutral-800 text-sm">{outfit.components.bottom}</p>
            </div>
          </div>
          <div className="space-y-4">
            <div>
              <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1">Footwear</p>
              <p className="font-semibold text-neutral-800 text-sm">{outfit.components.footwear}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1">Details</p>
              <p className="font-semibold text-neutral-800 text-xs text-neutral-500 leading-tight">
                {outfit.components.accessories.join(', ')}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-indigo-50/50 p-4 rounded-xl">
          <p className="text-sm font-medium text-indigo-900 italic">
            " {outfit.whyItWorks} "
          </p>
        </div>
      </div>

      <div className="lg:w-72 flex flex-col gap-4">
        <button 
          onClick={() => onVisualize()}
          disabled={isGenerating}
          className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 disabled:opacity-50"
        >
          {isGenerating ? (
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <Sparkles size={18} />
          )}
          Visualize on Me
        </button>
        
        <div className="space-y-3">
          <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest flex items-center gap-2">
            <ShoppingBag size={10} />
            Buying Options
          </p>
          {outfit.buyingOptions.map((opt, i) => (
            <a 
              key={i}
              href={opt.url} 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center justify-between p-3 rounded-xl border border-neutral-100 hover:border-indigo-200 hover:bg-indigo-50/20 transition-all group/opt"
            >
              <div className="flex flex-col">
                <span className="font-bold text-sm text-neutral-800">{opt.store}</span>
                <span className="text-xs text-neutral-500">{opt.priceRange}</span>
              </div>
              <ChevronRight size={16} className="text-neutral-300 group-hover/opt:translate-x-1 transition-transform" />
            </a>
          ))}
        </div>
      </div>
    </div>
  </div>
);
