import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { User } from "lucide-react";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useApp } from "@/contexts/AppContext";
import { useToast } from "@/hooks/use-toast";
import { useEffect } from "react";

const schema = z.object({
  name: z.string().min(2, "Name required"),
  phone: z.string().min(10, "Phone required"),
  bloodGroup: z.string().min(1, "Blood group required"),
  gender: z.string().min(1, "Gender required"),
  address: z.string().min(5, "Address required"),
});

type FormValues = z.infer<typeof schema>;

export default function Profile() {
  const { profile, updateProfile } = useApp();
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: profile.name,
      phone: profile.phone,
      bloodGroup: profile.bloodGroup,
      gender: profile.gender,
      address: profile.address,
    },
  });

  useEffect(() => {
    form.reset({
      name: profile.name,
      phone: profile.phone,
      bloodGroup: profile.bloodGroup,
      gender: profile.gender,
      address: profile.address,
    });
  }, [profile, form]);

  const onSubmit = (values: FormValues) => {
    updateProfile(values);
    toast({ title: "Profile saved!", description: "Your profile has been updated." });
  };

  const completionFields = ["name", "phone", "bloodGroup", "gender", "address"] as const;
  const completed = completionFields.filter((f) => !!profile[f]).length;
  const pct = Math.round((completed / completionFields.length) * 100);

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-4"
      >
        <div className="w-14 h-14 rounded-2xl bg-purple-600/20 border border-purple-500/40 flex items-center justify-center">
          <User className="text-purple-400" size={26} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Profile</h1>
          <p className="text-slate-400 text-sm">Keep your info up to date for accurate emergency response</p>
        </div>
      </motion.div>

      {/* Completion bar */}
      <div className="bg-slate-900/60 border border-purple-500/20 rounded-2xl p-5">
        <div className="flex items-center justify-between mb-3">
          <span className="text-slate-300 text-sm font-medium">Profile Completion</span>
          <span className="text-purple-400 font-bold">{pct}%</span>
        </div>
        <div className="h-2 bg-slate-700/50 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="h-full rounded-full bg-purple-600 shadow-[0_0_10px_rgba(139,92,246,0.6)]"
          />
        </div>
        {pct === 100 && (
          <p className="text-emerald-400 text-xs mt-2">+20 points to your safety score</p>
        )}
      </div>

      {/* Form */}
      <div className="bg-slate-900/60 backdrop-blur-xl border border-purple-500/20 rounded-2xl p-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-slate-300">Full Name</FormLabel>
                    <FormControl>
                      <Input {...field} data-testid="input-profile-name" className="bg-slate-800/50 border-purple-500/30 text-white" placeholder="Jane Doe" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-slate-300">Phone Number</FormLabel>
                    <FormControl>
                      <Input {...field} data-testid="input-profile-phone" className="bg-slate-800/50 border-purple-500/30 text-white" placeholder="+1 234 567 8900" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="bloodGroup"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-slate-300">Blood Group</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-blood-group" className="bg-slate-800/50 border-purple-500/30 text-white">
                          <SelectValue placeholder="Select blood group" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="bg-slate-800 border-purple-500/30">
                        {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((g) => (
                          <SelectItem key={g} value={g} className="text-white focus:bg-purple-600/30">{g}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="gender"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-slate-300">Gender</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-gender" className="bg-slate-800/50 border-purple-500/30 text-white">
                          <SelectValue placeholder="Select gender" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="bg-slate-800 border-purple-500/30">
                        {["Male", "Female", "Other", "Prefer not to say"].map((g) => (
                          <SelectItem key={g} value={g} className="text-white focus:bg-purple-600/30">{g}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-slate-300">Address</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      data-testid="input-profile-address"
                      className="bg-slate-800/50 border-purple-500/30 text-white resize-none"
                      placeholder="Your home or primary address"
                      rows={3}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button
              type="submit"
              data-testid="button-save-profile"
              className="bg-purple-600 hover:bg-purple-500 text-white shadow-[0_0_20px_rgba(139,92,246,0.4)] border border-purple-400/30 px-8 h-11"
            >
              Save Profile
            </Button>
          </form>
        </Form>
      </div>
    </div>
  );
}
