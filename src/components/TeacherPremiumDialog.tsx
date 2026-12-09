import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2, Settings, Sparkles, FileText, Brain, BarChart3, CheckCircle2, Crown, Heart, RefreshCw, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { useSubscription, TEACHER_MONTHLY_PRICE, TEACHER_YEARLY_PRICE } from "@/hooks/useSubscription";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { toast } from "sonner";

interface TeacherPremiumDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const TeacherPremiumDialog = ({ open, onOpenChange }: TeacherPremiumDialogProps) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { isTeacherPremium, subscriptionEnd, loading, startCheckout, openPortal, isAndroidNative, isIOSNative, restorePurchases, iosPrices } = useSubscription();
  const [checkoutLoading, setCheckoutLoading] = useState<string | null>(null);
  const [restoring, setRestoring] = useState(false);

  // Preț afișat: 35,99 pe Android, prețul real din App Store pe iOS (fallback 37,99), 29 pe web
  const teacherPrice = isAndroidNative
    ? "35,99"
    : isIOSNative
    ? iosPrices?.teacher_monthly
      ? iosPrices.teacher_monthly.price.toFixed(2).replace(".", ",")
      : "37,99"
    : "29";

  const handleRestore = async () => {
    setRestoring(true);
    try {
      await restorePurchases();
      toast.success("Achizițiile au fost verificate");
    } catch (err) {
      console.error(err);
      toast.error("Nu s-au putut restaura achizițiile");
    } finally {
      setRestoring(false);
    }
  };

  const handlePurchase = async (priceId: string) => {
    if (!user) {
      onOpenChange(false);
      navigate("/auth");
      return;
    }
    setCheckoutLoading(priceId);
    try {
      await startCheckout(priceId);
    } catch (err) {
      console.error("Checkout error:", err);
    } finally {
      setCheckoutLoading(null);
    }
  };

  const handleManage = async () => {
    try {
      await openPortal();
    } catch (err) {
      console.error("Portal error:", err);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-center text-xl flex items-center justify-center gap-2">
            <Sparkles className="h-6 w-6 text-primary" />
            Profesor AI
          </DialogTitle>
          <DialogDescription className="text-center text-foreground/70">
            Instrumente AI pentru profesori
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-2">
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : isTeacherPremium ? (
            <div className="text-center space-y-3">
              <div className="text-4xl">🎓</div>
              <p className="text-lg font-bold text-primary">Profesor AI activ!</p>
              <p className="text-sm text-foreground/70">
                Ai acces la toate funcționalitățile AI pentru profesori.
              </p>
              {subscriptionEnd && (
                <p className="text-xs text-foreground/50">
                  Activ până la: {new Date(subscriptionEnd).toLocaleDateString("ro-RO")}
                </p>
              )}
              <p className="text-sm text-destructive flex items-center justify-center gap-1.5 font-medium">
                <Heart className="h-4 w-4 fill-destructive" /> Inimi nelimitate active
              </p>
              <Button variant="outline" onClick={handleManage} className="mt-2 gap-2">
                <Settings className="h-4 w-4" />
                {isAndroidNative
                  ? "Gestionează în Google Play"
                  : isIOSNative
                  ? "Gestionează în App Store"
                  : "Gestionează abonamentul"}
              </Button>
            </div>
          ) : (
            <>
              {/* Free tier */}
              <div className="rounded-lg border border-border bg-card p-3">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
                  <p className="text-sm font-semibold text-foreground">Free</p>
                </div>
                <ul className="space-y-1 text-xs text-foreground/60">
                  <li>• Gestionare clase și elevi</li>
                  <li>• Atribuire provocări</li>
                  <li>• Vizualizare progres de bază</li>
                </ul>
              </div>

              {/* AI tier benefits */}
              <div className="rounded-lg border-2 border-primary bg-primary/5 p-3">
                <div className="flex items-center gap-2 mb-2">
                  <Crown className="h-4 w-4 text-primary" />
                  <p className="text-sm font-semibold text-primary">Profesor AI</p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <FileText className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                    <p className="text-xs text-foreground/70">Până la <span className="font-semibold text-foreground">60 teste salvate</span> (față de 40 verificat / 20 neverificat), max. 4 itemi AI/test</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <Brain className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                    <p className="text-xs text-foreground/70"><span className="font-semibold text-foreground">Feedback AI</span> automat pentru elevi</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <BarChart3 className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                    <p className="text-xs text-foreground/70"><span className="font-semibold text-foreground">Statistici și rapoarte</span> avansate</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <Sparkles className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                    <p className="text-xs text-foreground/70"><span className="font-semibold text-foreground">Corectura probleme</span> folosind AI</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <Users className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                    <p className="text-xs text-foreground/70"><span className="font-semibold text-foreground">Rezolvare în tandem</span> — elevii scriu împreună același cod, în timp real, la provocări</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <Heart className="h-4 w-4 text-destructive mt-0.5 flex-shrink-0 fill-destructive" />
                    <p className="text-xs text-foreground/70"><span className="font-semibold text-foreground">Inimi nelimitate</span> — exersează fără limite</p>
                  </div>
                </div>
              </div>

              {/* Pricing card */}
              <div className="flex justify-center">
                <button
                  onClick={() => handlePurchase(TEACHER_MONTHLY_PRICE)}
                  disabled={!!checkoutLoading}
                  className="relative w-full rounded-xl border-2 border-primary bg-card p-4 text-center hover:border-primary/80 transition-colors disabled:opacity-50"
                >
                  <p className="text-xs text-foreground/60 mb-1">Lunar</p>
                  <p className="text-2xl font-bold text-foreground">{teacherPrice} <span className="text-sm font-normal">RON</span></p>
                  <p className="text-xs text-foreground/50">/lună</p>
                  {checkoutLoading === TEACHER_MONTHLY_PRICE && (
                    <Loader2 className="absolute top-2 right-2 h-4 w-4 animate-spin text-primary" />
                  )}
                </button>
              </div>

              <p className="text-[10px] text-center text-foreground/40">
                Preț de fondator
              </p>

              {/* Required subscription disclosure (Apple Guideline 3.1.2) */}
              <div className="rounded-md border border-border/60 bg-muted/30 p-2.5 space-y-1">
                <p className="text-[10px] text-foreground/70 leading-relaxed">
                  <strong className="text-foreground">PyRo Profesor AI</strong> — abonament cu reînnoire automată, durată 1 lună, preț {teacherPrice} RON/lună (sau echivalentul afișat în App Store/Google Play).
                </p>
                <p className="text-[10px] text-foreground/60 leading-relaxed">
                  Plata se face din contul Apple ID/Google la confirmare. Abonamentul se reînnoiește automat dacă nu îl anulezi cu cel puțin 24h înainte de finalul perioadei. Îl poți gestiona din setările contului tău.
                </p>
                <div className="flex items-center justify-center gap-3 pt-1">
                  <a href="/terms-of-use" target="_blank" rel="noreferrer" className="text-[10px] text-primary underline">
                    Termeni de utilizare (EULA)
                  </a>
                  <span className="text-[10px] text-foreground/30">•</span>
                  <a href="/privacy-policy" target="_blank" rel="noreferrer" className="text-[10px] text-primary underline">
                    Confidențialitate
                  </a>
                </div>
              </div>

              <p className="text-[10px] text-center text-foreground/40">
                {isAndroidNative
                  ? "Plata se procesează prin Google Play"
                  : isIOSNative
                  ? "Plata se procesează prin App Store"
                  : "Plata se procesează securizat prin Stripe"}
              </p>
              {(isAndroidNative || isIOSNative) && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleRestore}
                  disabled={restoring}
                  className="w-full gap-2 text-xs"
                >
                  {restoring ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <RefreshCw className="h-3 w-3" />
                  )}
                  Restaurează achizițiile
                </Button>
              )}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default TeacherPremiumDialog;
