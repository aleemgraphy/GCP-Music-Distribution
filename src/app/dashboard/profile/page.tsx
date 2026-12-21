export default function ProfilePage() {
  return (
    <div>
      <h1 className="text-3xl font-black">Artist profile</h1>
      <form className="mt-6 grid gap-5 rounded-xl border bg-white p-6 md:grid-cols-2">
        <label>Legal name<input className="mt-2 w-full rounded-lg border px-4 py-3" name="legalName" /></label>
        <label>Artist name<input className="mt-2 w-full rounded-lg border px-4 py-3" name="artistName" required /></label>
        <label>Email<input className="mt-2 w-full rounded-lg border px-4 py-3" name="email" type="email" /></label>
        <label>Phone<input className="mt-2 w-full rounded-lg border px-4 py-3" name="phone" /></label>
        <label>Country<select className="mt-2 w-full rounded-lg border px-4 py-3" name="country"><option value="UG">Uganda</option><option value="KE">Kenya</option><option value="TZ">Tanzania</option></select></label>
        <button className="h-12 self-end rounded-lg bg-[#153b5b] px-5 font-bold text-white" type="submit">Save profile</button>
      </form>
    </div>
  );
}
