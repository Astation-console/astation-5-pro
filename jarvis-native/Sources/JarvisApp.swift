import SwiftUI
import AVFoundation
import Speech
import UserNotifications
import UIKit

@main
struct JarvisApp: App {
    var body: some Scene { WindowGroup { ContentView().preferredColorScheme(.dark) } }
}

struct Entry: Identifiable, Codable {
    var id = UUID()
    var text: String
    var done = false
}
struct Message: Identifiable {
    var id = UUID()
    var text: String
    var user: Bool
}

final class Jarvis: ObservableObject {
    @Published var messages = [Message(text: "Systemy gotowe. Powiedz: pomoc.", user: false)]
    @Published var notes: [Entry] = [] { didSet { persist(notes, "jarvis.notes") } }
    @Published var tasks: [Entry] = [] { didSet { persist(tasks, "jarvis.tasks") } }
    @Published var voice = true { didSet { UserDefaults.standard.set(voice, forKey:"jarvis.voice") } }
    @Published var listening = false
    @Published var status = "SYSTEM ONLINE"
    @Published var deadline: Date? 
    private let synthesizer = AVSpeechSynthesizer()
    private let engine = AVAudioEngine()
    private let recognizer = SFSpeechRecognizer(locale: Locale(identifier:"pl-PL"))
    private var recognition: SFSpeechRecognitionTask?
    private var request: SFSpeechAudioBufferRecognitionRequest?
    private var tapInstalled = false
    private var lastSpeech = ""
    init() {
        notes = restore("jarvis.notes")
        tasks = restore("jarvis.tasks")
        voice = UserDefaults.standard.object(forKey:"jarvis.voice") as? Bool ?? true
        deadline = UserDefaults.standard.object(forKey:"jarvis.deadline") as? Date
        UIDevice.current.isBatteryMonitoringEnabled = true
    }
    private func persist(_ list:[Entry], _ key:String) {
        if let data = try? JSONEncoder().encode(list) { UserDefaults.standard.set(data,forKey:key) }
    }
    private func restore(_ key:String) -> [Entry] {
        guard let data = UserDefaults.standard.data(forKey:key) else { return [] }
        return (try? JSONDecoder().decode([Entry].self,from:data)) ?? []
    }
    func speak(_ text:String) {
        guard voice else { return }
        synthesizer.stopSpeaking(at:.immediate)
        let utterance = AVSpeechUtterance(string:text)
        utterance.voice = AVSpeechSynthesisVoice(language:"pl-PL")
        utterance.rate = AVSpeechUtteranceDefaultSpeechRate * 0.94
        synthesizer.speak(utterance)
    }
    func answer(_ text:String) { messages.append(.init(text:text,user:false)); speak(text) }
    func addNote(_ text:String) { if !text.isEmpty { notes.insert(.init(text:text),at:0) } }
    func addTask(_ text:String) { if !text.isEmpty { tasks.insert(.init(text:text),at:0) } }
    func command(_ raw:String) {
        let t = raw.trimmingCharacters(in:.whitespacesAndNewlines)
        guard !t.isEmpty else { return }
        messages.append(.init(text:t,user:true))
        let q = t.lowercased().replacingOccurrences(of:"j.a.r.v.i.s.",with:"").replacingOccurrences(of:"jarvis",with:"").trimmingCharacters(in:CharacterSet(charactersIn:" ,:?!"))
        if q.hasPrefix("zapisz notatkę") || q.hasPrefix("zapamiętaj") {
            let prefix = q.hasPrefix("zapamiętaj") ? "zapamiętaj" : "zapisz notatkę"
            let content = String(q.dropFirst(prefix.count)).trimmingCharacters(in:CharacterSet(charactersIn:" :"))
            if content.isEmpty { answer("Podaj treść notatki.") } else { addNote(content); answer("Notatka zapisana.") }
        } else if q.hasPrefix("dodaj zadanie") {
            let content = String(q.dropFirst("dodaj zadanie".count)).trimmingCharacters(in:CharacterSet(charactersIn:" :"))
            if content.isEmpty { answer("Podaj treść zadania.") } else { addTask(content); answer("Zadanie dodane.") }
        } else if q.contains("godzin") { answer("Jest godzina "+Date.now.formatted(date:.omitted,time:.shortened)+".") }
        else if q.contains("data") || q.contains("jaki dziś") { answer(Date.now.formatted(date:.complete,time:.omitted)) }
        else if q.contains("bateri") { let b = UIDevice.current.batteryLevel; answer(b < 0 ? "Poziom baterii jest niedostępny." : "Bateria: "+String(Int(b*100))+" procent.") }
        else if q.contains("moje notatki") { answer(notes.isEmpty ? "Nie masz notatek." : notes.prefix(8).map{$0.text}.joined(separator:", ")) }
        else if q.contains("moje zadania") { let open = tasks.filter{ !$0.done }; answer(open.isEmpty ? "Brak aktywnych zadań." : open.prefix(8).map{$0.text}.joined(separator:", ")) }
        else if q.contains("minutnik") {
            let number = q.split(whereSeparator:{ !$0.isNumber }).first.flatMap{Int($0)} ?? 0
            if (1...1440).contains(number) { startTimer(number); answer("Minutnik uruchomiony na \(number) minut.") }
            else { answer("Podaj czas, na przykład minutnik 5 minut.") }
        } else if q.contains("pomoc") || q.contains("co umiesz") { answer("Powiedz: która godzina, jaka data, stan baterii, zapisz notatkę, dodaj zadanie, moje notatki, moje zadania albo minutnik 5 minut.") }
        else if q.contains("status") || q.hasPrefix("cześć") || q.hasPrefix("hej") { answer("Witam. Wszystkie systemy gotowe.") }
        else { answer("Nie rozpoznaję tej komendy. Powiedz pomoc, aby poznać dostępne funkcje.") }
    }
    func startTimer(_ minutes:Int) {
        guard (1...1440).contains(minutes) else { return }
        let end = Date().addingTimeInterval(Double(minutes)*60)
        deadline = end
        UserDefaults.standard.set(end,forKey:"jarvis.deadline")
        let center = UNUserNotificationCenter.current()
        center.removePendingNotificationRequests(withIdentifiers:["jarvis.timer"])
        center.requestAuthorization(options:[.alert,.sound]) { granted,_ in
            guard granted else { return }
            let content = UNMutableNotificationContent()
            content.title = "J.A.R.V.I.S."
            content.body = "Minutnik zakończony."
            content.sound = .default
            let trigger = UNTimeIntervalNotificationTrigger(timeInterval:Double(minutes)*60,repeats:false)
            center.add(UNNotificationRequest(identifier:"jarvis.timer",content:content,trigger:trigger))
        }
    }
    func stopTimer() {
        deadline = nil; UserDefaults.standard.removeObject(forKey:"jarvis.deadline")
        UNUserNotificationCenter.current().removePendingNotificationRequests(withIdentifiers:["jarvis.timer"])
    }
    func toggleMic() {
        if listening { finishSpeech(); return }
        SFSpeechRecognizer.requestAuthorization { [weak self] permission in
            DispatchQueue.main.async {
                guard let self else { return }
                guard permission == .authorized else { self.answer("Brak zgody na rozpoznawanie mowy."); return }
                AVAudioSession.sharedInstance().requestRecordPermission { allowed in
                    DispatchQueue.main.async { if allowed { self.startSpeech() } else { self.answer("Brak zgody na mikrofon.") } }
                }
            }
        }
    }
    private func startSpeech() {
        guard let recognizer, recognizer.isAvailable else { answer("Rozpoznawanie mowy jest niedostępne."); return }
        synthesizer.stopSpeaking(at:.immediate)
        stopSpeech()
        lastSpeech = ""
        do {
            try AVAudioSession.sharedInstance().setCategory(.record,mode:.measurement,options:.duckOthers)
            try AVAudioSession.sharedInstance().setActive(true)
            let r = SFSpeechAudioBufferRecognitionRequest()
            r.shouldReportPartialResults = true
            r.requiresOnDeviceRecognition = recognizer.supportsOnDeviceRecognition
            request = r
            let node = engine.inputNode
            let format = node.outputFormat(forBus:0)
            guard format.sampleRate > 0, format.channelCount > 0 else { throw NSError(domain:"JarvisAudio",code:1) }
            node.installTap(onBus:0,bufferSize:1024,format:format) { buffer,_ in r.append(buffer) }
            tapInstalled = true
            engine.prepare(); try engine.start()
            listening = true; status = "SŁUCHAM"
            recognition = recognizer.recognitionTask(with:r) { [weak self] result,error in
                DispatchQueue.main.async {
                    guard let self, self.listening else { return }
                    if let result { self.lastSpeech = result.bestTranscription.formattedString; if result.isFinal { self.finishSpeech(); return } }
                    if error != nil { self.finishSpeech() }
                }
            }
        } catch { stopSpeech(); answer("Nie udało się uruchomić mikrofonu.") }
    }
    private func finishSpeech() {
        let text = lastSpeech
        stopSpeech()
        if !text.isEmpty { command(text) }
    }
    private func stopSpeech() {
        listening = false; status = "SYSTEM ONLINE"
        if engine.isRunning { engine.stop() }
        if tapInstalled { engine.inputNode.removeTap(onBus:0); tapInstalled = false }
        request?.endAudio(); recognition?.cancel(); request = nil; recognition = nil
        try? AVAudioSession.sharedInstance().setActive(false,options:.notifyOthersOnDeactivation)
        try? AVAudioSession.sharedInstance().setCategory(.playback,mode:.default)
    }
}

struct ContentView: View {
    @StateObject private var vm = Jarvis()
    @State private var input = ""
    @State private var note = ""
    @State private var task = ""
    @State private var minutes = 5
    @State private var tab = 0
    @State private var spin = false
    @Environment(\.accessibilityReduceMotion) var reduceMotion
    let cyan = Color(red:0.31,green:0.85,blue:1)
    let navy = Color(red:0.035,green:0.065,blue:0.12)
    var body: some View {
        TabView(selection:$tab) {
            NavigationStack { home }.tabItem { Label("Start",systemImage:"cpu") }.tag(0)
            NavigationStack { chat }.tabItem { Label("Asystent",systemImage:"waveform") }.tag(1)
            NavigationStack { notes }.tabItem { Label("Notatki",systemImage:"note.text") }.tag(2)
            NavigationStack { tasks }.tabItem { Label("Zadania",systemImage:"checklist") }.tag(3)
            NavigationStack { tools }.tabItem { Label("System",systemImage:"slider.horizontal.3") }.tag(4)
        }.tint(cyan)
    }
    var home: some View {
        ScrollView {
            VStack(spacing:24) {
                HStack { VStack(alignment:.leading,spacing:4) { Text("J.A.R.V.I.S.").font(.system(size:26,weight:.heavy,design:.monospaced)); Text("PERSONAL OS / 01").font(.caption2).tracking(3).foregroundStyle(cyan) }; Spacer(); Label(vm.status,systemImage:"circle.fill").font(.system(size:10,weight:.bold,design:.monospaced)).foregroundStyle(.green) }
                ZStack {
                    Circle().fill(RadialGradient(colors:[cyan.opacity(0.24),navy],center:.center,startRadius:10,endRadius:110)).frame(width:240,height:240)
                    ForEach(0..<5) { i in Circle().stroke(cyan.opacity(0.15+Double(i)*0.07),style:StrokeStyle(lineWidth:1,dash:i.isMultiple(of:2) ? [4,7] : [])).frame(width:CGFloat(110+i*27),height:CGFloat(110+i*27)) }
                    Circle().trim(from:0.06,to:0.63).stroke(cyan,style:StrokeStyle(lineWidth:4,lineCap:.round)).frame(width:196,height:196).rotationEffect(.degrees(spin ? 360 : 0))
                    Circle().fill(RadialGradient(colors:[.white,cyan,navy],center:.center,startRadius:0,endRadius:47)).frame(width:92,height:92).shadow(color:cyan.opacity(0.9),radius:25)
                    Image(systemName:vm.listening ? "waveform" : "sparkle").font(.system(size:33,weight:.light)).foregroundStyle(.white)
                }.accessibilityHidden(true).onAppear { if !reduceMotion && !spin { withAnimation(.linear(duration:10).repeatForever(autoreverses:false)){ spin=true } } }
                TimelineView(.periodic(from:.now,by:1)) { context in VStack(spacing:4) { Text(context.date,style:.time).font(.system(size:46,weight:.semibold,design:.rounded)); Text(context.date.formatted(date:.complete,time:.omitted)).foregroundStyle(.secondary) } }
                Button { vm.toggleMic() } label: { Label(vm.listening ? "Zakończ nagranie" : "Porozmawiaj z J.A.R.V.I.S.E.M.",systemImage:vm.listening ? "stop.circle" : "mic.fill").frame(maxWidth:.infinity).padding(5) }.buttonStyle(.borderedProminent).tint(cyan).foregroundStyle(navy)
                if let msg = vm.messages.last(where:{ !$0.user }) { Text(msg.text).font(.subheadline).foregroundStyle(.secondary).multilineTextAlignment(.center) }
                LazyVGrid(columns:[GridItem(.flexible()),GridItem(.flexible())],spacing:12) {
                    tile("Asystent","waveform","Komendy głosowe",1)
                    tile("Notatki","note.text","\(vm.notes.count) zapisanych",2)
                    tile("Zadania","checklist","\(vm.tasks.filter{ !$0.done }.count) aktywnych",3)
                    tile("Narzędzia","timer","Minutnik i ustawienia",4)
                }
            }.padding(20)
        }.background(navy.ignoresSafeArea()).toolbar(.hidden,for:.navigationBar)
    }
    func tile(_ title:String,_ symbol:String,_ sub:String,_ target:Int)->some View {
        Button { tab=target } label: { VStack(alignment:.leading,spacing:9) { Image(systemName:symbol).font(.title2).foregroundStyle(cyan); Text(title).font(.headline).foregroundStyle(.white); Text(sub).font(.caption).foregroundStyle(.secondary) }.frame(maxWidth:.infinity,alignment:.leading).padding(16).background(.white.opacity(0.065),in:RoundedRectangle(cornerRadius:20)).overlay(RoundedRectangle(cornerRadius:20).stroke(cyan.opacity(0.14))) }.buttonStyle(.plain)
    }
    var chat: some View {
        VStack(spacing:12) {
            ScrollViewReader { proxy in ScrollView { LazyVStack(spacing:12) { ForEach(vm.messages) { msg in HStack { if msg.user { Spacer(minLength:35) }; VStack(alignment:.leading,spacing:5) { Text(msg.user ? "TY" : "J.A.R.V.I.S.").font(.caption2).tracking(2).foregroundStyle(cyan); Text(msg.text).textSelection(.enabled) }.padding(14).background(msg.user ? cyan.opacity(0.15) : Color.white.opacity(0.06),in:RoundedRectangle(cornerRadius:17)); if !msg.user { Spacer(minLength:35) } }.id(msg.id) } }.padding() }.onChange(of:vm.messages.count){_,_ in if let id=vm.messages.last?.id { withAnimation { proxy.scrollTo(id,anchor:.bottom) } } } }
            HStack { TextField("Wpisz polecenie…",text:$input).textFieldStyle(.roundedBorder).onSubmit(send); Button(action:send){Image(systemName:"arrow.up.circle.fill").font(.title)}; Button { vm.toggleMic() } label:{Image(systemName:vm.listening ? "stop.circle" : "mic.circle.fill").font(.title)} }.padding(.horizontal).padding(.bottom,10)
        }.navigationTitle("Asystent").background(navy)
    }
    func send(){ vm.command(input);input="" }
    var notes: some View { List { Section("Nowa notatka") { TextField("Treść",text:$note,axis:.vertical); Button("Zapisz"){vm.addNote(note.trimmingCharacters(in:.whitespacesAndNewlines));note=""}.disabled(note.trimmingCharacters(in:.whitespacesAndNewlines).isEmpty) }; Section("Zapisane") { ForEach(vm.notes){Text($0.text)}.onDelete{vm.notes.remove(atOffsets:$0)}; if vm.notes.isEmpty { Text("Nie masz jeszcze notatek.").foregroundStyle(.secondary) } } }.navigationTitle("Notatki") }
    var tasks: some View { List { Section("Nowe zadanie"){TextField("Co zrobić?",text:$task);Button("Dodaj"){vm.addTask(task.trimmingCharacters(in:.whitespacesAndNewlines));task=""}.disabled(task.trimmingCharacters(in:.whitespacesAndNewlines).isEmpty)}; Section("Twoje zadania"){ForEach($vm.tasks){$entry in Button { entry.done.toggle() } label:{HStack{Image(systemName:entry.done ? "checkmark.circle.fill":"circle").foregroundStyle(cyan); Text(entry.text).strikethrough(entry.done).foregroundStyle(entry.done ? .secondary:.primary)}}.buttonStyle(.plain)}.onDelete{vm.tasks.remove(atOffsets:$0)}} }.navigationTitle("Zadania") }
    var tools: some View { Form { Section("Minutnik"){TimelineView(.periodic(from:.now,by:1)){ctx in let seconds=max(0,Int(ceil((vm.deadline?.timeIntervalSince(ctx.date) ?? 0)))); Text(String(format:"%02d:%02d",seconds/60,seconds%60)).font(.system(size:42,weight:.semibold,design:.monospaced)).frame(maxWidth:.infinity).monospacedDigit() }; Stepper("\(minutes) min",value:$minutes,in:1...120); Button("Uruchom"){vm.startTimer(minutes)};Button("Zatrzymaj",role:.destructive){vm.stopTimer()} }; Section("Asystent"){Toggle("Odpowiedzi głosowe",isOn:$vm.voice); Button("Test głosu"){vm.speak("Systemy gotowe.")} }; Section("Prywatność"){Text("Notatki i zadania pozostają na urządzeniu. Rozpoznawanie mowy korzysta z funkcji Apple; może wymagać internetu, jeśli polski model lokalny nie jest dostępny. Asystent działa na określonych poleceniach, bez zewnętrznego API AI.").font(.footnote).foregroundStyle(.secondary)}; Section("Wersja"){Text("J.A.R.V.I.S. Native 1.0 • projekt fanowski")}}.navigationTitle("System") }
}
