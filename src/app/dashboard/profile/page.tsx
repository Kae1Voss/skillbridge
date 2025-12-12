"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { User, Globe, Briefcase, Loader2, Upload } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { getProfile, updateProfile, Profile } from "@/lib/profile-service";
import { supabase } from "@/lib/supabase";

export default function ProfilePage() {
  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [profile, setProfile] = useState<Partial<Profile>>({});

  useEffect(() => {
    if (user) {
      getProfile(user.id).then(p => {
        if (p) setProfile(p);
        setFetching(false);
      });
    }
  }, [user]);

  const handleSave = async () => {
    if (!user) return;
    setLoading(true);
    try {
      await updateProfile(user.id, profile);
      alert("Profile updated successfully!");
    } catch (err) {
      alert("Failed to update profile.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files || event.target.files.length === 0) {
      return;
    }
    if (!user) return;

    setUploading(true);
    const file = event.target.files[0];
    const fileExt = file.name.split('.').pop();
    const fileName = `${user.id}-${Math.random()}.${fileExt}`;
    const filePath = `${fileName}`;

    try {
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file);

      if (uploadError) {
        throw uploadError;
      }

      const { data } = supabase.storage.from('avatars').getPublicUrl(filePath);
      
      // Optimistic update
      setProfile(prev => ({ ...prev, avatar_url: data.publicUrl }));
      
      // Save to DB
      await updateProfile(user.id, { avatar_url: data.publicUrl });

    } catch (error) {
      alert('Error uploading avatar!');
      console.log(error);
    } finally {
      setUploading(false);
    }
  };

  if (fetching) return <div className="p-8"><Loader2 className="animate-spin text-blue-500" /></div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h2 className="text-3xl font-bold text-white tracking-tight">Profile Settings</h2>
        <p className="text-slate-400">Manage your public persona and account preferences.</p>
      </div>

      <div className="grid gap-8 md:grid-cols-[250px_1fr]">
        
        {/* Sidebar / Avatar Area */}
        <div className="space-y-6">
            <div className="flex flex-col items-center p-6 bg-slate-900/50 border border-slate-800 rounded-2xl text-center space-y-4">
                <div 
                    className="w-32 h-32 rounded-full bg-slate-800 border-4 border-slate-700 overflow-hidden relative group cursor-pointer"
                    onClick={() => fileInputRef.current?.click()}
                >
                    {profile.avatar_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={profile.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                        <User className="w-12 h-12 text-slate-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                    )}
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-xs font-bold uppercase text-white">
                        {uploading ? <Loader2 className="animate-spin w-6 h-6"/> : <Upload className="w-6 h-6" />}
                    </div>
                </div>
                <input
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    disabled={uploading}
                />
                <div>
                    <h3 className="text-xl font-bold text-white">{profile.full_name || "Anonymous"}</h3>
                    <p className="text-sm text-slate-500">@{profile.username || "username"}</p>
                </div>
            </div>

            <div className="p-4 bg-slate-900/30 border border-slate-800 rounded-xl space-y-3">
                 <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Stats</div>
                 <div className="flex justify-between text-sm">
                     <span className="text-slate-400">Level</span>
                     <span className="text-white font-medium">{profile.experience_level || "Beginner"}</span>
                 </div>
                 <div className="flex justify-between text-sm">
                     <span className="text-slate-400">Role</span>
                     <span className="text-white font-medium truncate max-w-[100px]">{profile.occupation || "N/A"}</span>
                 </div>
            </div>
        </div>

        {/* Main Form */}
        <div className="space-y-6">
            <div className="p-8 bg-slate-900/50 border border-slate-800 rounded-2xl space-y-6">
                <div className="grid gap-2">
                    <label className="text-sm font-medium text-slate-300">Display Name</label>
                    <div className="relative">
                        <User className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                        <Input 
                            value={profile.full_name || ""} 
                            onChange={(e) => setProfile({...profile, full_name: e.target.value})}
                            className="pl-10 bg-slate-950 border-slate-800 text-white" 
                        />
                    </div>
                </div>

                <div className="grid gap-2">
                    <label className="text-sm font-medium text-slate-300">Username</label>
                    <div className="relative">
                        <span className="absolute left-3 top-3 text-slate-500 text-sm">@</span>
                        <Input 
                            value={profile.username || ""} 
                            onChange={(e) => setProfile({...profile, username: e.target.value})}
                            className="pl-8 bg-slate-950 border-slate-800 text-white" 
                        />
                    </div>
                    <p className="text-xs text-slate-500">This is your public URL namespace.</p>
                </div>

                <div className="grid gap-2">
                    <label className="text-sm font-medium text-slate-300">Bio</label>
                    <textarea 
                        className="w-full min-h-[100px] p-3 rounded-md bg-slate-950 border border-slate-800 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        value={profile.biography || ""}
                        onChange={(e) => setProfile({...profile, biography: e.target.value})}
                        placeholder="Tell us about your learning journey..."
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                        <label className="text-sm font-medium text-slate-300">Website</label>
                        <div className="relative">
                            <Globe className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                            <Input 
                                value={profile.website || ""} 
                                onChange={(e) => setProfile({...profile, website: e.target.value})}
                                className="pl-10 bg-slate-950 border-slate-800 text-white" 
                            />
                        </div>
                    </div>
                     <div className="grid gap-2">
                        <label className="text-sm font-medium text-slate-300">Experience</label>
                        <div className="relative">
                            <Briefcase className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                             <Input 
                                disabled
                                value={profile.experience_level || ""} 
                                className="pl-10 bg-slate-950 border-slate-800 text-slate-500" 
                            />
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex justify-end gap-4">
                <Button variant="ghost" className="text-slate-400 hover:text-white">Cancel</Button>
                <Button onClick={handleSave} disabled={loading} className="bg-blue-600 hover:bg-blue-500 text-white px-8">
                    {loading ? "Saving..." : "Save Changes"}
                </Button>
            </div>
        </div>
      </div>
    </div>
  );
}
